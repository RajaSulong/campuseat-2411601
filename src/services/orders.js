import {
  collection,
  doc,
  onSnapshot,
  query,
  where,
  serverTimestamp,
  writeBatch,
  updateDoc,
  deleteDoc,
} from "firebase/firestore";
import { db } from "../firebase.js";

// One order per vendor in the cart, all in a single batch.
export async function placeOrders(user, cart, details) {
  const byVendor = new Map();
  for (const line of cart) {
    const lines = byVendor.get(line.item.vendorId) ?? [];
    byVendor.set(line.item.vendorId, [...lines, line]);
  }

  const batch = writeBatch(db);
  for (const [vendorId, lines] of byVendor) {
    const ref = doc(collection(db, "orders")); // new document, auto id
    batch.set(ref, {
      studentUid: user.uid,
      studentName: details.name,
      mahallah: details.mahallah,
      pickupTime: details.pickupTime,
      vendorId,
      vendorName: lines[0].item.vendorName,
      items: lines.map(({ item, qty }) => ({
        itemId: item.id,
        name: item.name,
        price: item.price,
        qty,
      })),
      total: lines.reduce((sum, { item, qty }) => sum + item.price * qty, 0),
      status: "Received",
      createdAt: serverTimestamp(),
    });
  }
  await batch.commit();
}

export function subscribeToMyOrders(uid, onData, onError) {
  // TODO 3 (done): only this student's orders
  const q = query(collection(db, "orders"), where("studentUid", "==", uid));
  return onSnapshot(
    q,
    (snapshot) => {
      const orders = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      // newest first; sorted here because where() + orderBy() on another field needs an index
      orders.sort(
        (a, b) =>
          (b.createdAt?.toMillis?.() ?? Date.now()) -
          (a.createdAt?.toMillis?.() ?? Date.now()),
      );
      onData(orders);
    },
    onError,
  );
}

// B5, Update: change ONE field. The other fields of the order stay as they are.
export function changePickupTime(orderId, pickupTime) {
  return updateDoc(doc(db, "orders", orderId), { pickupTime });
}

// B5, Delete: remove the whole document.
export function cancelOrder(orderId) {
  // TODO 5 (done): note the return, so callers can await it
  return deleteDoc(doc(db, "orders", orderId));
}
