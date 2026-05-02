import { auth, db } from "@/lib/firebase";
import { collection, getDocs, query, where } from "firebase/firestore";
import { create } from "zustand";
import { WalletService } from "../services/WalletService";

interface Invitation {
  id: string;
  fromEmail: string;
  toEmail: string;
  status: "pending" | "accepted" | "declined";
  createdAt: string;
}

interface SharedWallet {
  id: string;
  ownerEmail: string;
  name: string;
}

interface Member {
  uid: string;
  email: string;
  joinedAt: string;
}

interface WalletState {
  invitations: Invitation[];
  sharedWallets: SharedWallet[];
  members: Member[];
  isLoading: boolean;
  fetchData: () => Promise<void>;
  inviteMember: (email: string) => Promise<void>;
  acceptInvitation: (inviteId: string) => Promise<void>;
  declineInvitation: (inviteId: string) => Promise<void>;
  removeMember: (memberUid: string) => Promise<void>;
  leaveWallet: (ownerUid: string) => Promise<void>;
}

export const useWalletStore = create<WalletState>((set, get) => ({
  invitations: [],
  sharedWallets: [],
  members: [],
  isLoading: false,

  fetchData: async () => {
    const user = auth.currentUser;
    if (!user) return;

    set({ isLoading: true });

    try {
      // 1. Fetch Invitations sent to me
      let invites: Invitation[] = [];
      if (user.email) {
        const q = query(
          collection(db, "invitations"),
          where("toEmail", "==", user.email),
          where("status", "==", "pending"),
        );

        const snapshot = await getDocs(q);
        invites = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as Invitation[];
      }

      // 2. Fetch Shared Wallets (Who shared with me)
      const shared = (await WalletService.getSharedWallets()) as any[];
      const formattedShared = shared.map((w) => ({
        id: w.id,
        ownerEmail: w.ownerEmail || "Unknown",
        name: w.name || "Shared Wallet",
      }));

      // 3. Fetch Members (Who I shared with)
      const members = (await WalletService.getMembers()) as any[];
      const formattedMembers = members.map((m) => ({
        uid: m.uid,
        email: m.email,
        joinedAt: m.joinedAt,
      }));

      set({
        invitations: invites,
        sharedWallets: formattedShared,
        members: formattedMembers,
        isLoading: false,
      });
    } catch (error) {
      console.error("Failed to fetch wallet data:", error);
      set({ isLoading: false });
    }
  },

  inviteMember: async (email: string) => {
    await WalletService.inviteMember(email);
    await get().fetchData();
  },

  acceptInvitation: async (inviteId: string) => {
    await WalletService.acceptInvitation(inviteId);
    await get().fetchData();

    // Automatically trigger sync to fetch the shared data from the new wallet
    try {
      const { SyncService } = await import("../services/SyncService");
      await SyncService.sync(); // Silent sync

      // Refresh local stores to show the new data
      const { useAccountStore } = await import("./useAccountStore");
      const { useTransactionStore } = await import("./useTransactionStore");
      const { useCategoryStore } = await import("./useCategoryStore");
      const { useBudgetStore } = await import("./useBudgetStore");

      const currentMonth = new Date().toISOString().substring(0, 7);
      await Promise.all([
        useAccountStore.getState().fetchAccounts(),
        useTransactionStore.getState().fetchTransactions(currentMonth),
        useCategoryStore.getState().fetchCategories(),
        useBudgetStore.getState().fetchBudget(currentMonth),
      ]);
    } catch (e) {
      console.warn("Failed to trigger sync after accepting invitation:", e);
    }
  },

  declineInvitation: async (inviteId: string) => {
    const { doc, setDoc } = await import("firebase/firestore");
    await setDoc(
      doc(db, "invitations", inviteId),
      { status: "declined" },
      { merge: true },
    );
    await get().fetchData();
  },

  removeMember: async (memberUid: string) => {
    await WalletService.removeMember(memberUid);
    await get().fetchData();
  },

  leaveWallet: async (ownerUid: string) => {
    await WalletService.leaveWallet(ownerUid);
    await get().fetchData();

    // Trigger sync to cleanup local data from the wallet we just left
    try {
      const { SyncService } = await import("../services/SyncService");
      
      // Explicitly purge local data for this wallet before syncing
      await SyncService.purgeWalletData(ownerUid);
      
      await SyncService.sync(); // Silent sync

      // Refresh local stores to cleanup UI
      const { useAccountStore } = await import("./useAccountStore");
      const { useTransactionStore } = await import("./useTransactionStore");
      const { useCategoryStore } = await import("./useCategoryStore");
      const { useBudgetStore } = await import("./useBudgetStore");

      const currentMonth = new Date().toISOString().substring(0, 7);
      await Promise.all([
        useAccountStore.getState().fetchAccounts(),
        useTransactionStore.getState().fetchTransactions(currentMonth),
        useCategoryStore.getState().fetchCategories(),
        useBudgetStore.getState().fetchBudget(currentMonth),
      ]);
    } catch (e) {
      console.warn("Failed to trigger sync after leaving wallet:", e);
    }
  },
}));
