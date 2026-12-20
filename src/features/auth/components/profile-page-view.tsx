"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import {
  BadgeCheck,
  Check,
  Mail,
  MapPin,
  Pencil,
  Plus,
  Star,
  Trash2,
  UserRound,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { StorefrontShell } from "@/components/ui/storefront-shell";
import {
  createSavedAddress,
  deleteSavedAddress,
  setDefaultSavedAddress,
} from "@/features/address/address-actions";
import {
  getSavedAddresses,
  type SavedAddress,
} from "@/features/address/address-queries";
import { useCart } from "@/features/product/hooks/use-cart";
import { authClient } from "@/lib/auth/auth-client";
import { VIETNAM_PROVINCES } from "@/lib/vietnam-provinces";

export default function ProfilePageView() {
  const { data: session, isPending, refetch } = authClient.useSession();
  const cart = useCart();
  const nameInputId = useId();
  const [editedName, setEditedName] = useState<{
    userId: string;
    value: string;
  } | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isEditingName, setIsEditingName] = useState(false);
  const name =
    session && editedName?.userId === session.user.id
      ? editedName.value
      : (session?.user.name ?? "");

  const handleProfileSubmit = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();
    setNotice(null);

    const updatedName = name.trim();
    if (!updatedName) {
      setNotice("Họ và tên không được để trống.");
      return;
    }

    if (!session) return;

    if (updatedName === session.user.name) {
      setIsEditingName(false);
      return;
    }

    setIsSaving(true);
    try {
      const { error } = await authClient.updateUser({ name: updatedName });
      if (error) {
        setNotice(error.message ?? "Không thể cập nhật hồ sơ.");
        return;
      }

      setEditedName({ userId: session.user.id, value: updatedName });
      await refetch();
      setIsEditingName(false);
      setNotice("Đã cập nhật họ và tên.");
    } catch {
      setNotice("Không thể kết nối. Vui lòng thử lại.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <StorefrontShell activePage="profile" cartCount={cart.totalCount}>
      <main className="flex-1 py-8 sm:py-12">
        <Container>
          <div className="mx-auto max-w-2xl">
            <h1 className="mb-5 text-2xl font-bold tracking-tight text-brand-navy">
              Hồ sơ của bạn
            </h1>

            {isPending ? (
              <div
                role="status"
                className="rounded-2xl border border-tech-border bg-white p-6 text-sm text-text-muted"
              >
                Đang tải hồ sơ...
              </div>
            ) : session ? (
              <section className="rounded-2xl border border-tech-border bg-white p-5 shadow-tech-card sm:p-7">
                <div className="flex items-center gap-4 border-b border-tech-border-subtle pb-5">
                  <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-tech-border bg-brand-indigo-light text-brand-primary">
                    <UserRound aria-hidden="true" className="size-5" />
                  </span>
                  <div className="min-w-0">
                    <h2 className="truncate text-lg font-semibold text-brand-navy">
                      {session.user.name}
                    </h2>
                    <p className="truncate text-sm text-text-muted">
                      {session.user.email}
                    </p>
                  </div>
                </div>

                <dl className="divide-y divide-tech-border-subtle border-t border-tech-border-subtle">
                  <div
                    className={`flex gap-4 py-4 ${
                      isEditingName
                        ? "flex-col sm:flex-row sm:items-center sm:justify-between"
                        : "items-center justify-between"
                    }`}
                  >
                    <dt className="text-sm text-text-muted">Họ và tên</dt>
                    <dd
                      className={`flex min-w-0 items-center gap-2 ${
                        isEditingName ? "w-full sm:w-auto" : ""
                      }`}
                    >
                      {isEditingName ? (
                        <form
                          onSubmit={handleProfileSubmit}
                          className="flex w-full min-w-0 items-center gap-1.5 sm:w-auto"
                        >
                          <Label htmlFor={nameInputId} className="sr-only">
                            Họ và tên
                          </Label>
                          <Input
                            id={nameInputId}
                            value={name}
                            onChange={(event) =>
                              setEditedName({
                                userId: session.user.id,
                                value: event.target.value,
                              })
                            }
                            maxLength={100}
                            required
                            disabled={isSaving}
                            className="h-9 min-w-0 flex-1 sm:w-48 sm:flex-none"
                          />
                          <Button
                            type="submit"
                            variant="ghost"
                            size="icon"
                            aria-label="Lưu họ và tên"
                            disabled={isSaving}
                            className="text-brand-primary"
                          >
                            <Check />
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            aria-label="Hủy chỉnh sửa"
                            disabled={isSaving}
                            onClick={() => {
                              setEditedName({
                                userId: session.user.id,
                                value: session.user.name,
                              });
                              setIsEditingName(false);
                              setNotice(null);
                            }}
                          >
                            <X />
                          </Button>
                        </form>
                      ) : (
                        <>
                          <span className="truncate text-right text-sm font-medium text-brand-navy">
                            {name}
                          </span>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            aria-label="Chỉnh sửa họ và tên"
                            onClick={() => {
                              setEditedName({
                                userId: session.user.id,
                                value: session.user.name,
                              });
                              setIsEditingName(true);
                              setNotice(null);
                            }}
                            className="shrink-0 text-text-muted hover:text-brand-primary"
                          >
                            <Pencil />
                          </Button>
                        </>
                      )}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-4 py-4">
                    <dt className="flex items-center gap-2 text-sm text-text-muted">
                      <Mail className="size-4" />
                      Email
                    </dt>
                    <dd className="flex items-center gap-1.5 text-right text-sm font-medium text-brand-navy">
                      {session.user.email}
                      {session.user.emailVerified && (
                        <BadgeCheck
                          aria-label="Email đã xác minh"
                          className="size-4 shrink-0 text-brand-primary"
                        />
                      )}
                    </dd>
                  </div>
                </dl>

                {notice && (
                  <p role="status" className="mt-3 text-sm text-brand-primary">
                    {notice}
                  </p>
                )}

                <Link href="/orders" className="mt-2 inline-flex">
                  <Button variant="outline" size="sm">
                    Xem đơn hàng
                  </Button>
                </Link>

                <AddressBook userId={session.user.id} />
              </section>
            ) : (
              <section className="rounded-2xl border border-tech-border bg-white p-6 text-center shadow-tech-card">
                <p className="text-sm text-text-muted">
                  Vui lòng đăng nhập để xem hồ sơ của bạn.
                </p>
                <Link href="/auth" className="mt-4 inline-flex">
                  <Button variant="primary" size="sm">
                    Đăng nhập
                  </Button>
                </Link>
              </section>
            )}
          </div>
        </Container>
      </main>
    </StorefrontShell>
  );
}

function AddressBook({ userId }: { userId: string }) {
  const [savedAddresses, setSavedAddresses] = useState<SavedAddress[]>([]);
  const [addressOwnerId, setAddressOwnerId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [phone, setPhone] = useState("");
  const [phoneTouched, setPhoneTouched] = useState(false);
  const addAddressFormRef = useRef<HTMLFormElement>(null);
  const phoneError =
    phoneTouched && phone.length !== 10
      ? "Số điện thoại phải gồm đúng 10 chữ số."
      : null;

  const loadAddresses = useCallback(async () => {
    try {
      const result = await getSavedAddresses();
      if (result.success) {
        setSavedAddresses(result.data);
        setAddressOwnerId(userId);
        setNotice(null);
      } else {
        setSavedAddresses([]);
        setAddressOwnerId(userId);
        setNotice(result.error);
      }
    } catch (error) {
      console.error(error);
      setSavedAddresses([]);
      setAddressOwnerId(userId);
      setNotice("Không thể tải địa chỉ. Vui lòng thử lại.");
    } finally {
      setIsLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    let cancelled = false;
    getSavedAddresses()
      .then((result) => {
        if (cancelled) return;
        if (result.success) {
          setSavedAddresses(result.data);
          setAddressOwnerId(userId);
        } else {
          setSavedAddresses([]);
          setAddressOwnerId(userId);
          setNotice(result.error);
        }
      })
      .catch((error: unknown) => {
        console.error(error);
        if (!cancelled) {
          setSavedAddresses([]);
          setAddressOwnerId(userId);
          setNotice("Không thể tải địa chỉ. Vui lòng thử lại.");
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [userId]);

  const currentAddresses =
    addressOwnerId === userId ? savedAddresses : [];

  const handleCreateAddress = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();
    setIsSaving(true);
    setFormError(null);
    setNotice(null);

    const form = event.currentTarget;
    const data = new FormData(form);
    try {
      const result = await createSavedAddress({
        recipientName: data.get("recipientName"),
        phone: data.get("phone"),
        province: data.get("province"),
        addressLine: data.get("addressLine"),
        isDefault: data.get("isDefault") === "on",
      });

      if (result.success) {
        form.reset();
        setPhone("");
        setPhoneTouched(false);
        await loadAddresses();
        setIsAddDialogOpen(false);
        setNotice("Đã lưu địa chỉ.");
      } else {
        setFormError(result.error);
      }
    } catch (error) {
      console.error(error);
      setFormError("Không thể lưu địa chỉ. Vui lòng thử lại.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleSetDefault = async (id: number) => {
    setIsSaving(true);
    setNotice(null);
    try {
      const result = await setDefaultSavedAddress(id);
      if (result.success) {
        await loadAddresses();
        setNotice("Đã đổi địa chỉ mặc định.");
      } else {
        setNotice(result.error);
      }
    } catch (error) {
      console.error(error);
      setNotice("Không thể đổi địa chỉ mặc định. Vui lòng thử lại.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    setIsSaving(true);
    setNotice(null);
    try {
      const result = await deleteSavedAddress(id);
      if (result.success) {
        await loadAddresses();
        setNotice("Đã xóa địa chỉ.");
      } else {
        setNotice(result.error);
      }
    } catch (error) {
      console.error(error);
      setNotice("Không thể xóa địa chỉ. Vui lòng thử lại.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="mt-6 border-t border-tech-border-subtle pt-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <MapPin className="size-4 text-brand-primary" />
          <h2 className="text-base font-semibold text-brand-navy">
            Sổ địa chỉ
          </h2>
        </div>
        <Dialog
          open={isAddDialogOpen}
          onOpenChange={(open) => {
            setIsAddDialogOpen(open);
            setFormError(null);
            if (!open) {
              addAddressFormRef.current?.reset();
              setPhone("");
              setPhoneTouched(false);
            }
          }}
        >
          <DialogTrigger
            render={
              <Button
                type="button"
                variant="outline"
                size="sm"
                aria-label="Thêm địa chỉ"
              >
                <Plus className="size-4" />
                Thêm địa chỉ
              </Button>
            }
          />
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>Thêm địa chỉ giao hàng</DialogTitle>
            </DialogHeader>
            <form
              ref={addAddressFormRef}
              onSubmit={handleCreateAddress}
              className="space-y-3"
            >
              {formError && (
                <p
                  role="alert"
                  className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800"
                >
                  {formError}
                </p>
              )}
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <Label htmlFor="saved-address-recipient" className="text-xs">
                    Họ tên người nhận
                  </Label>
                  <Input
                    id="saved-address-recipient"
                    name="recipientName"
                    required
                    maxLength={100}
                    disabled={isSaving}
                    className="h-9"
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="saved-address-phone" className="text-xs">
                    Số điện thoại
                  </Label>
                  <Input
                    id="saved-address-phone"
                    name="phone"
                    type="tel"
                    inputMode="numeric"
                    value={phone}
                    required
                    minLength={10}
                    maxLength={10}
                    pattern="[0-9]{10}"
                    title="Số điện thoại phải gồm đúng 10 chữ số."
                    aria-invalid={Boolean(phoneError)}
                    aria-describedby={
                      phoneError ? "saved-address-phone-error" : undefined
                    }
                    onValueChange={(value) => {
                      setPhone(
                        value.replace(/\D/g, "").slice(0, 10),
                      );
                      setFormError(null);
                    }}
                    onBlur={() => setPhoneTouched(true)}
                    onInvalid={(event) => {
                      event.preventDefault();
                      setPhoneTouched(true);
                    }}
                    disabled={isSaving}
                    className="h-9"
                  />
                  {phoneError && (
                    <p
                      id="saved-address-phone-error"
                      role="alert"
                      className="text-xs text-rose-700"
                    >
                      {phoneError}
                    </p>
                  )}
                </div>
              </div>
              <div className="space-y-1">
                <Label htmlFor="saved-address-province" className="text-xs">
                  Tỉnh / Thành phố
                </Label>
                <select
                  id="saved-address-province"
                  name="province"
                  defaultValue={VIETNAM_PROVINCES[0]}
                  disabled={isSaving}
                  className="h-9 w-full rounded-lg border border-input bg-white px-2.5 text-sm text-brand-navy outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  {VIETNAM_PROVINCES.map((province) => (
                    <option key={province} value={province}>
                      {province}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <Label htmlFor="saved-address-line" className="text-xs">
                  Địa chỉ chi tiết
                </Label>
                <Input
                  id="saved-address-line"
                  name="addressLine"
                  required
                  maxLength={300}
                  disabled={isSaving}
                  placeholder="Số nhà, tên đường, phường/xã"
                  className="h-9"
                />
              </div>
              <label className="flex items-center gap-2 text-sm text-text-secondary">
                <input
                  type="checkbox"
                  name="isDefault"
                  className="accent-brand-primary"
                />
                Đặt làm địa chỉ mặc định
              </label>
              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  disabled={isSaving}
                  onClick={() => setIsAddDialogOpen(false)}
                >
                  Hủy
                </Button>
                <Button type="submit" variant="primary" disabled={isSaving}>
                  {isSaving ? "Đang lưu..." : "Lưu địa chỉ"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading || addressOwnerId !== userId ? (
        <p role="status" className="text-sm text-text-muted">
          Đang tải địa chỉ...
        </p>
      ) : currentAddresses.length === 0 ? (
        <p className="mb-4 text-sm text-text-muted">
          Bạn chưa lưu địa chỉ giao hàng nào.
        </p>
      ) : (
        <ul className="mb-5 space-y-3">
          {currentAddresses.map((address) => (
            <li
              key={address.id}
              className="rounded-xl border border-tech-border-subtle bg-surface-card p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 space-y-1 text-sm">
                  <p className="font-semibold text-brand-navy">
                    {address.recipientName}
                    {address.isDefault && (
                      <span className="ml-2 inline-flex items-center gap-1 text-xs font-medium text-brand-primary">
                        <Star className="size-3" />
                        Mặc định
                      </span>
                    )}
                  </p>
                  <p className="text-text-secondary">{address.phone}</p>
                  <p className="text-text-muted">
                    {address.addressLine}, {address.province}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  {!address.isDefault && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={isSaving}
                      onClick={() => void handleSetDefault(address.id)}
                    >
                      Đặt mặc định
                    </Button>
                  )}
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={`Xóa địa chỉ của ${address.recipientName}`}
                    disabled={isSaving}
                    onClick={() => void handleDelete(address.id)}
                    className="text-text-muted hover:text-tech-red"
                  >
                    <Trash2 />
                  </Button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      {notice && (
        <p role="status" className="mt-3 text-sm text-brand-primary">
          {notice}
        </p>
      )}
    </div>
  );
}
