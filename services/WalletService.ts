import { auth, db } from "@/lib/firebase";
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  setDoc,
  where
} from "firebase/firestore";

export interface WalletShare {
  walletId: string;
  ownerId: string;
  ownerEmail: string;
  status: "active" | "pending";
}

export class WalletService {
  /**
   * Invite a user to share the current user's wallet
   */
  static async inviteMember(email: string) {
    const user = auth.currentUser;
    if (!user) throw new Error("User not authenticated");

    // In a real app, you'd look up the UID by email.
    // For this implementation, we'll assume the email IS the lookup key or we use a Cloud Function.
    // Let's simplify: the invitation is stored in a 'pending_invites' collection.

    const inviteId = `${user.uid}_${email.replace(/\./g, "_")}`;
    await setDoc(doc(db, "invitations", inviteId), {
      fromUid: user.uid,
      fromEmail: user.email,
      toEmail: email,
      status: "pending",
      createdAt: new Date().toISOString(),
      walletName: `${user.displayName || user.email}'s Wallet`,
    });
  }

  /**
   * Accept an invitation
   */
  static async acceptInvitation(inviteId: string) {
    const user = auth.currentUser;
    if (!user) throw new Error("User not authenticated");

    const inviteRef = doc(db, "invitations", inviteId);
    const inviteSnapshot = await getDoc(inviteRef);

    if (!inviteSnapshot.exists()) throw new Error("Invitation not found");
    const inviteData = inviteSnapshot.data();

    // 1. Update invitation status
    await setDoc(inviteRef, { status: "accepted" }, { merge: true });

    // 2. Add to recipient's accessible_wallets
    const walletRef = doc(
      db,
      `users/${user.uid}/accessible_wallets`,
      inviteData.fromUid,
    );
    await setDoc(walletRef, {
      ownerId: inviteData.fromUid,
      ownerEmail: inviteData.fromEmail,
      name: inviteData.walletName || "Shared Wallet",
      addedAt: new Date().toISOString(),
    });

    // 3. Add recipient to owner's members list (to allow secure access in Rules)
    const memberRef = doc(
      db,
      `users/${inviteData.fromUid}/members`,
      user.uid
    );
    await setDoc(memberRef, {
      uid: user.uid,
      email: user.email,
      role: "member",
      joinedAt: new Date().toISOString(),
    });
  }

  /**
   * Get all members sharing the current user's wallet
   */
  static async getMembers() {
    const user = auth.currentUser;
    if (!user) return [];

    const q = query(collection(db, `users/${user.uid}/members`));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((d) => ({
      uid: d.id,
      ...d.data(),
    }));
  }

  /**
   * Remove a member from current user's wallet
   */
  static async removeMember(memberUid: string) {
    const user = auth.currentUser;
    if (!user) throw new Error("User not authenticated");

    // Remove from owner's members list - this is what revokes access
    const memberRef = doc(db, `users/${user.uid}/members`, memberUid);
    await deleteDoc(memberRef);
    
    // Note: We don't delete from member's accessible_wallets because we don't have permission.
    // The member's client will clean this up when they encounter a permission error during sync.
  }

  /**
   * Leave a shared wallet owned by someone else
   */
  static async leaveWallet(ownerUid: string) {
    const user = auth.currentUser;
    if (!user) throw new Error("User not authenticated");

    // 1. Remove from my accessible_wallets
    const walletRef = doc(db, `users/${user.uid}/accessible_wallets`, ownerUid);
    await deleteDoc(walletRef);

    // 2. Remove me from owner's members list
    // This might fail if the owner doesn't allow members to remove themselves from the list,
    // but typically security rules allow "delete if request.auth.uid == resource.data.uid"
    try {
      const memberRef = doc(db, `users/${ownerUid}/members`, user.uid);
      await deleteDoc(memberRef);
    } catch (error) {
      console.warn("Could not remove self from owner's member list, but local access is revoked:", error);
    }
  }

  /**
   * Get all shared wallets this user has access to (with metadata)
   */
  static async getSharedWallets(): Promise<WalletShare[]> {
    const user = auth.currentUser;
    if (!user) return [];

    const q = query(collection(db, `users/${user.uid}/accessible_wallets`));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((d) => {
      const data = d.data();
      return {
        walletId: d.id,
        ownerId: data.ownerId,
        ownerEmail: data.ownerEmail,
        status: "active", // If it's in accessible_wallets, it's active
      };
    });
  }

  /**
   * Get all wallet IDs this user has access to (for sync)
   */
  static async getAccessibleWallets(): Promise<string[]> {
    const user = auth.currentUser;
    if (!user) return [];

    const q = query(collection(db, `users/${user.uid}/accessible_wallets`));

    const snapshot = await getDocs(q);
    return snapshot.docs.map((d) => d.id);
  }
}
