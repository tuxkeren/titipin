"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createOrderRecord, payOrder } from "@/lib/orders";
import type { ItemStatus, PaymentMethod } from "@/lib/constants";
import { clearAdminCookie, loginAdmin, requireAdmin } from "@/lib/auth";
import {
  activateTripRecord,
  addProductRecord,
  createTripRecord,
  setCustomItemPriceRecord,
  setItemStatusRecord,
  setProductOverrideRecord,
} from "@/lib/admin";
import { resetSampleData } from "@/lib/sample-data";
import { isValidImageUrl, saveProductPhoto } from "@/lib/upload";

export type FormState = { error?: string } | null;

const ITEM_STATUSES: ItemStatus[] = ["DICARI", "KETEMU", "DIBELI", "DIKIRIM"];

function revalidateOrder(code: string) {
  revalidatePath("/admin");
  revalidatePath(`/admin/orders/${code}`);
  revalidatePath(`/status/${code}`);
  revalidatePath(`/checkout/${code}`);
  revalidatePath(`/konfirmasi/${code}`);
  revalidatePath("/status");
}

export async function createOrderAction(
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const tripId = Number(formData.get("tripId"));
  const customerName = String(formData.get("customerName") ?? "");
  const whatsapp = String(formData.get("whatsapp") ?? "");
  const address = String(formData.get("address") ?? "");
  const note = String(formData.get("note") ?? "");

  const items: { productId: string; qty: number }[] = [];
  let index = 0;
  while (formData.has(`product_${index}`)) {
    const productId = String(formData.get(`product_${index}`));
    const qty = Number(formData.get(`qty_${index}`));
    if (productId && qty > 0) items.push({ productId, qty });
    index += 1;
  }

  const customRequests: string[] = [];
  for (const [key, value] of formData.entries()) {
    if (key.startsWith("custom_") && typeof value === "string" && value.trim()) {
      customRequests.push(value.trim());
    }
  }

  if (!Number.isFinite(tripId) || tripId <= 0) {
    return { error: "Trip tidak ditemukan. Muat ulang halaman lalu coba lagi." };
  }

  const result = await createOrderRecord({
    tripId,
    customerName,
    whatsapp,
    address,
    note,
    items,
    customRequests,
  });

  if (!result.ok) return { error: result.error };

  revalidatePath("/admin");
  redirect(`/checkout/${result.code}`);
}

export async function payDPAction(code: string, method: PaymentMethod) {
  return payOrder(code, "DP", method);
}

export async function payFinalAction(code: string, method: PaymentMethod) {
  return payOrder(code, "LUNAS", method);
}

export async function adminLoginAction(
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (!email) return { error: "Email admin diisi dulu ya." };
  if (!password) return { error: "Password diisi dulu ya." };

  const ok = await loginAdmin(email, password);
  if (!ok) return { error: "Email atau password salah." };

  redirect("/admin");
}

export async function adminLogoutAction() {
  await clearAdminCookie();
  redirect("/admin");
}

export async function resetSampleDataAction() {
  await requireAdmin();
  const result = await resetSampleData();
  revalidatePath("/", "layout");
  redirect(`/admin?trip=${result.tripId}&reset=1`);
}

export async function createTripAction(
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireAdmin();

  const currencyChoice = String(formData.get("currency") ?? "JPY").toUpperCase();
  const customCurrency = String(formData.get("customCurrency") ?? "").toUpperCase().trim();
  const currency = currencyChoice === "LAINNYA" ? customCurrency : currencyChoice;

  const deadlineRaw = String(formData.get("orderDeadline") ?? "");
  let orderDeadline = deadlineRaw;
  if (deadlineRaw && !/[zZ]|[+-]\d{2}:?\d{2}$/.test(deadlineRaw)) {
    const withSeconds = deadlineRaw.length === 16 ? `${deadlineRaw}:00` : deadlineRaw;
    orderDeadline = new Date(`${withSeconds}+07:00`).toISOString();
  }

  try {
    const tripId = await createTripRecord({
      country: String(formData.get("country") ?? ""),
      city: String(formData.get("city") ?? ""),
      shoppingStart: String(formData.get("shoppingStart") ?? ""),
      shoppingEnd: String(formData.get("shoppingEnd") ?? ""),
      orderDeadline,
      currency,
      exchangeRate: Number(formData.get("exchangeRate") ?? 0),
      markupPercent: Number(formData.get("markupPercent") ?? 0),
      note: String(formData.get("note") ?? ""),
      isOpen: formData.get("isOpen") === "on",
    });
    revalidatePath("/", "layout");
    redirect(`/admin?trip=${tripId}&tripbaru=1`);
  } catch (error) {
    if (error && typeof error === "object" && "digest" in error) throw error;
    return { error: error instanceof Error ? error.message : "Gagal menyimpan trip." };
  }
}

export async function activateTripAction(formData: FormData) {
  await requireAdmin();
  const tripId = Number(formData.get("tripId"));
  if (Number.isFinite(tripId) && tripId > 0) {
    await activateTripRecord(tripId);
    revalidatePath("/", "layout");
    redirect(`/admin?trip=${tripId}`);
  }
  redirect("/admin/trips");
}

export async function addProductAction(
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireAdmin();

  const tripId = Number(formData.get("tripId"));
  if (!Number.isFinite(tripId) || tripId <= 0) {
    return { error: "Pilih trip dulu." };
  }

  const photo = formData.get("photo");
  let image = String(formData.get("imageUrl") ?? "").trim();
  try {
    if (photo instanceof File && photo.size > 0) {
      const uploaded = await saveProductPhoto(photo);
      if (uploaded) image = uploaded;
    }
    if (!image) image = "/images/products/placeholder.svg";
    if (!isValidImageUrl(image)) {
      return { error: "URL foto harus diawali https:// atau /images/." };
    }

    const overrideRaw = String(formData.get("overrideIdr") ?? "").replace(/\D/g, "");
    await addProductRecord({
      tripId,
      name: String(formData.get("name") ?? ""),
      store: String(formData.get("store") ?? ""),
      category: String(formData.get("category") ?? ""),
      priceForeign: Number(String(formData.get("priceForeign") ?? "").replace(",", ".")),
      overrideIdr: overrideRaw ? Number(overrideRaw) : null,
      image,
      description: String(formData.get("description") ?? ""),
    });
    revalidatePath("/", "layout");
    redirect(`/admin/katalog?trip=${tripId}&ditambah=1`);
  } catch (error) {
    if (error && typeof error === "object" && "digest" in error) throw error;
    return { error: error instanceof Error ? error.message : "Gagal menambah barang." };
  }
}

export async function setProductOverrideAction(formData: FormData) {
  await requireAdmin();
  const productId = String(formData.get("productId") ?? "");
  const tripId = Number(formData.get("tripId"));
  const raw = String(formData.get("overrideIdr") ?? "").replace(/\D/g, "");

  if (productId) {
    await setProductOverrideRecord(productId, raw ? Number(raw) : null);
  }
  revalidatePath("/", "layout");
  redirect(`/admin/katalog?trip=${tripId}`);
}

export async function setItemStatusAction(formData: FormData) {
  await requireAdmin();
  const itemId = Number(formData.get("itemId"));
  const code = String(formData.get("code") ?? "");
  const status = String(formData.get("status") ?? "") as ItemStatus;

  if (Number.isFinite(itemId) && ITEM_STATUSES.includes(status)) {
    await setItemStatusRecord(itemId, status);
    revalidateOrder(code);
  }
  redirect(`/admin/orders/${code}`);
}

export async function setCustomItemPriceAction(formData: FormData) {
  await requireAdmin();
  const itemId = Number(formData.get("itemId"));
  const code = String(formData.get("code") ?? "");
  const raw = String(formData.get("price") ?? "").replace(/\D/g, "");

  if (Number.isFinite(itemId) && raw) {
    await setCustomItemPriceRecord(itemId, Number(raw));
    revalidateOrder(code);
  }
  redirect(`/admin/orders/${code}`);
}
