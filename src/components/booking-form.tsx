"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  availabilityQuerySchema,
  createAppointmentSchema,
} from "@/schemas/appointments";

type BookingService = {
  id: string;
  nome: string;
  preco: string;
  duracaoMinutos: number;
};

type BookingBarber = {
  id: string;
  nome: string;
};

type AvailableSlot = {
  inicio: string;
  fim: string;
};

type BookingFormProps = {
  services: BookingService[];
  barbers: BookingBarber[];
  timeZone: string;
  initialDate: string;
  initialServiceId: string;
};

export function BookingForm({
  services,
  barbers,
  timeZone,
  initialDate,
  initialServiceId,
}: BookingFormProps) {
  const [serviceId, setServiceId] = useState(initialServiceId);
  const [barberId, setBarberId] = useState("");
  const [date, setDate] = useState(initialDate);
  const [slots, setSlots] = useState<AvailableSlot[]>([]);
  const [selectedStart, setSelectedStart] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [appointmentCreated, setAppointmentCreated] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const requestKey =
    serviceId && barberId && date
      ? `${serviceId}:${barberId}:${date}:${refreshKey}`
      : "";
  const availability = useMemo(() => {
    if (!serviceId || !barberId || !date) {
      return null;
    }

    return availabilityQuerySchema.safeParse({ serviceId, barberId, date });
  }, [serviceId, barberId, date]);
  const [loadedRequestKey, setLoadedRequestKey] = useState("");
  const isLoadingSlots = Boolean(
    requestKey && availability?.success && loadedRequestKey !== requestKey,
  );

  useEffect(() => {
    if (!requestKey || !availability?.success) {
      return;
    }

    const controller = new AbortController();
    const query = new URLSearchParams(availability.data);

    fetch(`/api/appointments/availability?${query}`, {
      cache: "no-store",
      signal: controller.signal,
    })
      .then(async (response) => {
        const result: { slots?: AvailableSlot[]; message?: string } = await response.json();
        if (!response.ok) {
          throw new Error(result.message ?? "Não foi possível consultar os horários.");
        }
        if (!controller.signal.aborted) {
          setSlots(result.slots ?? []);
          setLoadedRequestKey(requestKey);
        }
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }
        if (!controller.signal.aborted) {
          setSlots([]);
          setMessage(
            error instanceof Error
              ? error.message
              : "Não foi possível consultar os horários.",
          );
          setLoadedRequestKey(requestKey);
        }
      });

    return () => controller.abort();
  }, [availability, refreshKey, requestKey]);

  function resetAvailability() {
    setSlots([]);
    setSelectedStart("");
    setMessage("");
    setAppointmentCreated(false);
    setLoadedRequestKey("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setAppointmentCreated(false);

    if (!serviceId || !barberId || !selectedStart) {
      setMessage("Escolha o serviço, o barbeiro e um horário disponível.");
      return;
    }

    const parsed = createAppointmentSchema.safeParse({
      serviceId,
      barberId,
      inicio: selectedStart,
    });
    if (!parsed.success) {
      setMessage(parsed.error.issues[0]?.message ?? "Confira os dados do agendamento.");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const result: {
        message?: string;
        appointment?: { inicio: string; barber: { nome: string }; service: { nome: string } };
      } = await response.json();

      if (!response.ok || !result.appointment) {
        setMessage(result.message ?? "Não foi possível concluir o agendamento.");
        if (response.status === 409) {
          setRefreshKey((key) => key + 1);
        }
        return;
      }

      const appointmentTime = new Intl.DateTimeFormat("pt-BR", {
        dateStyle: "short",
        timeStyle: "short",
        timeZone,
      }).format(new Date(result.appointment.inicio));
      setMessage(
        `Agendamento solicitado para ${appointmentTime}, com ${result.appointment.barber.nome}.`,
      );
      setAppointmentCreated(true);
      setSelectedStart("");
      setRefreshKey((key) => key + 1);
    } catch {
      setMessage("Não foi possível conectar ao servidor. Tente novamente.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className="booking-form" onSubmit={handleSubmit}>
      <label>
        Serviço
        <select
          value={serviceId}
          onChange={(event) => {
            resetAvailability();
            setServiceId(event.target.value);
          }}
          required
        >
          <option value="">Selecione um serviço</option>
          {services.map((service) => (
            <option key={service.id} value={service.id}>
              {service.nome} — {service.duracaoMinutos} min — {service.preco}
            </option>
          ))}
        </select>
      </label>

      <label>
        Barbeiro
        <select
          value={barberId}
          onChange={(event) => {
            resetAvailability();
            setBarberId(event.target.value);
          }}
          required
        >
          <option value="">Selecione um barbeiro</option>
          {barbers.map((barber) => (
            <option key={barber.id} value={barber.id}>
              {barber.nome}
            </option>
          ))}
        </select>
      </label>

      <label>
        Data
        <input
          type="date"
          value={date}
          min={initialDate}
          onChange={(event) => {
            resetAvailability();
            setDate(event.target.value);
          }}
          required
        />
      </label>

      <fieldset className="booking-slots">
        <legend>Horários disponíveis</legend>
        {!serviceId || !barberId ? (
          <p>Selecione um serviço e um barbeiro para consultar os horários.</p>
        ) : !availability?.success ? (
          <p>
            {availability?.error.issues[0]?.message ??
              "Confira o serviço, o barbeiro e a data selecionados."}
          </p>
        ) : isLoadingSlots ? (
          <p>Consultando horários...</p>
        ) : slots.length === 0 ? (
          <p>Não há horários livres para esta data.</p>
        ) : (
          <div className="slot-options">
            {slots.map((slot) => {
              const label = new Intl.DateTimeFormat("pt-BR", {
                hour: "2-digit",
                minute: "2-digit",
                timeZone,
              }).format(new Date(slot.inicio));

              return (
                <label className="slot-option" key={slot.inicio}>
                  <input
                    type="radio"
                    name="inicio"
                    value={slot.inicio}
                    checked={selectedStart === slot.inicio}
                    onChange={() => setSelectedStart(slot.inicio)}
                  />
                  <span>{label}</span>
                </label>
              );
            })}
          </div>
        )}
      </fieldset>

      {message && (
        <p className="booking-message" role="status">
          {message}
        </p>
      )}

      {appointmentCreated && (
        <Link href="/" className="booking-home-link">
          Voltar à página inicial <span aria-hidden="true">→</span>
        </Link>
      )}

      <button
        type="submit"
        className="auth-submit"
        disabled={isSubmitting || isLoadingSlots || slots.length === 0}
      >
        {isSubmitting ? "Confirmando..." : "Confirmar agendamento"}
      </button>
    </form>
  );
}
