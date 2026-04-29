import { auth, db } from "@/lib/firebase";
import { collection, doc, getDocs, query, setDoc } from "firebase/firestore";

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
    });
  }

  /**
   * Accept an invitation
   */
  static async acceptInvitation(inviteId: string) {
    const user = auth.currentUser;
    if (!user) throw new Error("User not authenticated");

    const inviteRef = doc(db, "invitations", inviteId);
    // ... logic to move to shared_wallets ...
  }

  /**
   * Get all wallet IDs this user has access to
   */
  static async getAccessibleWallets(): Promise<string[]> {
    const user = auth.currentUser;
    if (!user) return [];

    const q = query(collection(db, `users/${user.uid}/accessible_wallets`));

    const snapshot = await getDocs(q);
    return snapshot.docs.map((d) => d.id); // returns walletIds (which are owners' UIDs)
  }

  /**
   * Share an existing account
   */
  static async shareAccount(accountId: string, targetEmail: string) {
    // Logic to mark account as shared and notify target user
  }
}
