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

interface WalletState {
  invitations: Invitation[];
  sharedWallets: SharedWallet[];
  isLoading: boolean;
  fetchData: () => Promise<void>;
  inviteMember: (email: string) => Promise<void>;
  acceptInvitation: (inviteId: string) => Promise<void>;
}

export const useWalletStore = create<WalletState>((set, get) => ({
  invitations: [],
  sharedWallets: [],
  isLoading: false,

  fetchData: async () => {
    const user = auth.currentUser;
    if (!user) return;

    set({ isLoading: true });

    // 1. Fetch Invitations sent to me
    const q = query(
      collection(db, "invitations"),
      where("toEmail", "==", user.email),
      where("status", "==", "pending"),
    );

    const snapshot = await getDocs(q);
    const invites = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as Invitation[];

    // 2. Fetch Shared Wallets (simplified for now)
    // In a real app, this would be from users/${uid}/accessible_wallets
    const walletIds = await WalletService.getAccessibleWallets();
    const shared = walletIds.map((id) => ({
      id,
      ownerEmail: "Đang tải...",
      name: "Ví dùng chung",
    }));

    set({ invitations: invites, sharedWallets: shared, isLoading: false });
  },

  inviteMember: async (email: string) => {
    await WalletService.inviteMember(email);
    // Refresh
    await get().fetchData();
  },

  acceptInvitation: async (inviteId: string) => {
    await WalletService.acceptInvitation(inviteId);
    // Refresh
    await get().fetchData();
  },
}));
