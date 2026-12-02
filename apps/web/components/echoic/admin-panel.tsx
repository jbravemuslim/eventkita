'use client';

import { useCallback, useEffect, useState } from 'react';
import type { AdminOrderSummary } from '@eventkita/shared';
import { formatIdr } from '@eventkita/shared';
import {
  CheckCircle2,
  Loader2,
  RefreshCw,
  ScanLine,
  XCircle,
} from 'lucide-react';
import { ApiClientError, apiFetch } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { SectionLabel } from '@/components/echoic/page';
import styles from '@/components/echoic/subpage.module.css';

const orderStatusLabel: Record<AdminOrderSummary['status'], string> = {
  PENDING_PAYMENT: 'Menunggu pembayaran',
  WAITING_VERIFICATION: 'Menunggu verifikasi',
  PAID: 'Lunas',
  EXPIRED: 'Kedaluwarsa',
  CANCELLED: 'Dibatalkan',
};

function errorMessage(caught: unknown, fallback: string): string {
  if (caught instanceof ApiClientError) {
    return Array.isArray(caught.details)
      ? caught.details[0]
      : caught.details ?? caught.message;
  }
  return fallback;
}

export function AdminPanel() {
  const [orders, setOrders] = useState<AdminOrderSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyOrder, setBusyOrder] = useState<string | null>(null);
  const [ticketCode, setTicketCode] = useState('');
  const [checkInBusy, setCheckInBusy] = useState(false);
  const [checkInMessage, setCheckInMessage] = useState<string | null>(null);
  const [checkInError, setCheckInError] = useState<string | null>(null);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await apiFetch<AdminOrderSummary[]>('/api/orders');
      setOrders(data);
    } catch (caught) {
      setError(errorMessage(caught, 'Tidak bisa memuat pesanan panitia.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadOrders();
  }, [loadOrders]);

  async function approve(orderCode: string) {
    setBusyOrder(orderCode);
    setError(null);

    try {
      await apiFetch(`/api/orders/${orderCode}/approve`, {
        method: 'POST',
        body: JSON.stringify({ note: 'Diverifikasi melalui panel panitia' }),
      });
      await loadOrders();
    } catch (caught) {
      setError(errorMessage(caught, 'Gagal menyetujui pembayaran.'));
    } finally {
      setBusyOrder(null);
    }
  }

  async function reject(orderCode: string) {
    setBusyOrder(orderCode);
    setError(null);

    try {
      await apiFetch(`/api/orders/${orderCode}/reject`, {
        method: 'POST',
        body: JSON.stringify({ reason: 'Ditolak melalui panel panitia' }),
      });
      await loadOrders();
    } catch (caught) {
      setError(errorMessage(caught, 'Gagal menolak pesanan.'));
    } finally {
      setBusyOrder(null);
    }
  }

  async function checkIn(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!ticketCode.trim()) {
      return;
    }

    setCheckInBusy(true);
    setCheckInMessage(null);
    setCheckInError(null);

    try {
      const result = await apiFetch<{
        ticketCode: string;
        attendeeName: string;
        status: string;
      }>(`/api/tickets/${encodeURIComponent(ticketCode.trim())}/checkin`, {
        method: 'POST',
        body: JSON.stringify({ note: 'Check-in melalui panel panitia' }),
      });
      setCheckInMessage(
        `Check-in berhasil: ${result.ticketCode} · ${result.attendeeName}`,
      );
      setTicketCode('');
      await loadOrders();
    } catch (caught) {
      setCheckInError(errorMessage(caught, 'Check-in gagal. Periksa kode tiket.'));
    } finally {
      setCheckInBusy(false);
    }
  }

  return (
    <section className="mt-20 border-t border-hairline pt-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <SectionLabel index="06">Panitia / Verifikasi</SectionLabel>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="rounded-none text-[10px] uppercase tracking-[0.12em]"
          onClick={() => void loadOrders()}
          disabled={loading}
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
          Muat ulang
        </Button>
      </div>

      {error ? (
        <p className="mt-6 border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-300">
          {error}
        </p>
      ) : null}

      <div className="mt-8 grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-start">
        <div>
          <div className="flex items-center justify-between gap-3">
            <p className={`${styles.label} text-muted`}>Pesanan terbaru</p>
            <span className={`${styles.label} text-muted`}>{orders.length} pesanan</span>
          </div>

          <div className="mt-4 space-y-4">
            {loading ? (
              <div className="h-40 animate-pulse border border-hairline bg-ground-alt" />
            ) : orders.length ? (
              orders.map((order) => {
                const canAct =
                  order.status === 'PENDING_PAYMENT' ||
                  order.status === 'WAITING_VERIFICATION';

                return (
                  <article
                    key={order.orderCode}
                    className="border border-hairline bg-ground-alt p-5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className={`${styles.label} text-amber`}>{order.orderCode}</p>
                        <h3 className={`${styles.display} mt-2 text-xl uppercase leading-tight text-ink`}>
                          {order.eventTitle}
                        </h3>
                        <p className="mt-1 text-xs text-ink-secondary">
                          {order.participantName} · {order.participantEmail}
                        </p>
                      </div>
                      <span className={`${styles.label} shrink-0 border px-2.5 py-1 text-[9px] ${
                        order.status === 'PAID'
                          ? 'border-teal/35 bg-teal/10 text-teal-light'
                          : order.status === 'CANCELLED'
                            ? 'border-rose-500/30 bg-rose-500/10 text-rose-300'
                            : 'border-amber/30 bg-amber/10 text-amber'
                      }`}>
                        {orderStatusLabel[order.status] ?? order.status}
                      </span>
                    </div>

                    <div className="mt-4 grid gap-2 border-t border-hairline pt-3 text-[11px] text-ink-secondary sm:grid-cols-3">
                      <span>{formatIdr(order.totalAmount)}</span>
                      <span>{order.tickets.length} tiket</span>
                      <span>
                        {new Intl.DateTimeFormat('id-ID', {
                          dateStyle: 'medium',
                          timeStyle: 'short',
                        }).format(new Date(order.createdAt))}
                      </span>
                    </div>

                    <p className="mt-3 break-all font-mono text-[11px] text-muted">
                      {order.tickets.map((ticket) => ticket.ticketCode).join(' · ')}
                    </p>

                    <div className="mt-4 flex flex-wrap items-center gap-2">
                      <Button
                        type="button"
                        size="sm"
                        className="rounded-none text-[10px] uppercase tracking-[0.12em]"
                        disabled={!canAct || busyOrder !== null}
                        onClick={() => void approve(order.orderCode)}
                      >
                        {busyOrder === order.orderCode ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                        ) : (
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        Setujui
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="rounded-none text-[10px] uppercase tracking-[0.12em]"
                        disabled={!canAct || busyOrder !== null}
                        onClick={() => void reject(order.orderCode)}
                      >
                        <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                        Tolak
                      </Button>
                    </div>
                  </article>
                );
              })
            ) : (
              <div className="border border-hairline bg-ground-alt p-6 text-sm text-ink-secondary">
                Belum ada pesanan masuk. Pesanan peserta akan tampil di sini.
              </div>
            )}
          </div>
        </div>

        <div className="border border-hairline bg-ground-alt p-6">
          <div className="flex items-center gap-2.5">
            <ScanLine className="h-4 w-4 text-amber" aria-hidden="true" />
            <p className={`${styles.label} text-ink`}>Check-in tiket</p>
          </div>
          <p className="mt-3 text-sm leading-6 text-ink-secondary">
            Masukkan kode tiket dari QR peserta. Tiket harus sudah berstatus
            <span className="text-ink"> aktif</span> setelah pembayaran diverifikasi.
          </p>

          <form className="mt-5 space-y-3" onSubmit={(event) => void checkIn(event)}>
            <label className="block">
              <span className={`${styles.label} text-muted`}>Kode tiket</span>
              <input
                value={ticketCode}
                onChange={(event) => setTicketCode(event.target.value)}
                placeholder="TKT-XXXXXXXXXX"
                className="mt-2 h-11 w-full border border-hairline bg-ground px-3 font-mono text-sm text-ink outline-none transition focus:border-amber"
              />
            </label>
            <Button
              type="submit"
              className="h-11 w-full rounded-none text-[10px] uppercase tracking-[0.12em]"
              disabled={checkInBusy || !ticketCode.trim()}
            >
              {checkInBusy ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <ScanLine className="h-4 w-4" aria-hidden="true" />
              )}
              Proses check-in
            </Button>
          </form>

          {checkInMessage ? (
            <p className="mt-4 border border-teal/35 bg-teal/10 p-3 text-xs text-teal-light">
              {checkInMessage}
            </p>
          ) : null}
          {checkInError ? (
            <p className="mt-4 border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-300">
              {checkInError}
            </p>
          ) : null}
        </div>
      </div>
    </section>
  );
}
