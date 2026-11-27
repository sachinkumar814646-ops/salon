"use client";

import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import Badge from "../../components/ui/Badge";
import {
  ArrowLeft,
  CalendarDays,
  Clock,
  User,
  Mail,
  Phone,
  Scissors,
  Tag,
  History,
} from "lucide-react";

const API =
  "https://jumeirah.premierwebtechservices.com/backend/api/admin/bookings";

/* ---------- Formatters ---------- */
const formatDate = (date) => {
  if (!date) return "-";
  const d = new Date(`${date}T00:00:00`); // local date, no timezone shift
  if (isNaN(d)) return date;
  return d.toLocaleDateString("en-IN", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatTime = (time) => {
  if (!time) return "-";
  const [h, m] = time.split(":");
  const hour = Number(h);
  const suffix = hour >= 12 ? "PM" : "AM";
  const hour12 = hour % 12 || 12;
  return `${hour12}:${m} ${suffix}`;
};

const formatTimeRange = (from, to) =>
  from || to ? `${formatTime(from)} - ${formatTime(to)}` : "-";

const formatDateTime = (value) => {
  if (!value) return "-";
  const d = new Date(value);
  return isNaN(d) ? value : d.toLocaleString("en-IN");
};

const statusClass = (status) => {
  switch ((status || "").toLowerCase()) {
    case "confirmed":
    case "approved":
    case "completed":
      return "bg-green-100 text-green-800";
    case "pending":
      return "bg-yellow-100 text-yellow-800";
    case "rescheduled":
      return "bg-blue-100 text-blue-800";
    case "cancelled":
    case "rejected":
      return "bg-red-100 text-red-800";
    default:
      return "bg-gray-100 text-gray-700";
  }
};

const actionLabel = (action) =>
  action ? action.charAt(0).toUpperCase() + action.slice(1) : "-";

/* ---------- Small building blocks ---------- */
const InfoRow = ({ icon: Icon, label, value }) => (
  <div className="flex items-start gap-3">
    {Icon && <Icon className="h-4 w-4 mt-1 text-muted-foreground shrink-0" />}
    <div className="min-w-0">
      <p className="text-sm text-muted-foreground mb-0">{label}</p>
      <p className="font-medium break-words">{value || "-"}</p>
    </div>
  </div>
);

const BookingView = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    const fetchBooking = async () => {
      try {
        setLoading(true);
        setError("");

        const res = await axios.get(`${API}/${id}`);

        if (ignore) return;

        if (res.data.success) {
          setBooking(res.data.data);
        } else {
          setError(res.data.message || "Booking not found");
        }
      } catch (err) {
        if (ignore) return;
        console.error("Failed to load booking", err);
        setError(err.response?.data?.message || "Failed to load booking");
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    fetchBooking();

    return () => {
      ignore = true;
    };
  }, [id]);

  /* ---------- States ---------- */
  if (loading) {
    return (
      <div className="py-16 text-center text-muted-foreground">
        Loading booking details...
      </div>
    );
  }

  if (error || !booking) {
    return (
      <div className="py-16 text-center space-y-4">
        <p className="text-red-500">{error || "Booking not found"}</p>
        <Button variant="outline" onClick={() => navigate(-1)}>
          <ArrowLeft className="h-4 w-4 mr-1" />
          Go Back
        </Button>
      </div>
    );
  }

  const history = booking.history || [];

  return (
    <div className="space-y-6 bg-white">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm" onClick={() => navigate(-1)}>
            <ArrowLeft className="h-4 w-4" />
          </Button>

          <div>
            <h1 className="text-3xl font-bold dark:text-white">
              Booking {booking.booking_code || `#${booking.id}`}
            </h1>
            <p className="text-muted-foreground">
              Created on {formatDateTime(booking.created_at)}
            </p>
          </div>
        </div>

        <Badge
          className={`capitalize text-sm px-4 py-1 ${statusClass(booking.status)}`}
        >
          {booking.status}
        </Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Schedule */}
          <Card>
            <CardHeader>
              <CardTitle>Appointment</CardTitle>
              <CardDescription>Scheduled date and time</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <InfoRow
                icon={CalendarDays}
                label="Date"
                value={formatDate(booking.date)}
              />
              <InfoRow
                icon={Clock}
                label="Time"
                value={formatTimeRange(booking.time_from, booking.time_to)}
              />
              <InfoRow label="Booking Code" value={booking.booking_code} />
              {booking.ky_code && (
                <InfoRow label="KY Code" value={booking.ky_code} />
              )}
            </CardContent>
          </Card>

          {/* Service */}
          <Card>
            <CardHeader>
              <CardTitle>Service</CardTitle>
              <CardDescription>What was booked</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              <InfoRow
                icon={Scissors}
                label="Service"
                value={booking.service?.service_name}
              />
              <InfoRow
                icon={Tag}
                label="Category"
                value={booking.category?.name}
              />
              <InfoRow
                icon={Tag}
                label="Subcategory"
                value={booking.subcategory?.name}
              />
            </CardContent>
          </Card>

          {/* History */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <History className="h-5 w-5" />
                Booking History
              </CardTitle>
              <CardDescription>Changes made to this booking</CardDescription>
            </CardHeader>
            <CardContent>
              {history.length === 0 ? (
                <p className="text-muted-foreground">No history available</p>
              ) : (
                <ol className="relative border-l border-gray-200 ml-2 space-y-6">
                  {history.map((h) => (
                    <li key={h.id} className="ml-5">
                      <span className="absolute -left-[7px] mt-1.5 h-3.5 w-3.5 rounded-full bg-[#00CED1] border-2 border-white" />

                      <div className="flex flex-wrap items-center gap-2">
                        <Badge
                          className={`capitalize ${statusClass(h.action)}`}
                        >
                          {actionLabel(h.action)}
                        </Badge>
                        <span className="text-xs text-muted-foreground">
                          {formatDateTime(h.created_at)}
                        </span>
                      </div>

                      <div className="mt-2 text-sm space-y-1">
                        {h.old_date && (
                          <p className="text-muted-foreground">
                            From: {formatDate(h.old_date)},{" "}
                            {formatTimeRange(h.old_time_from, h.old_time_to)}
                          </p>
                        )}
                        <p>
                          {h.old_date ? "To" : "Scheduled"}:{" "}
                          {formatDate(h.new_date)},{" "}
                          {formatTimeRange(h.new_time_from, h.new_time_to)}
                        </p>
                        {h.remarks && (
                          <p className="text-gray-700">Remarks: {h.remarks}</p>
                        )}
                      </div>
                    </li>
                  ))}
                </ol>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right column */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Customer</CardTitle>
              <CardDescription>Booked by</CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <InfoRow icon={User} label="Name" value={booking.name} />
              <InfoRow icon={Mail} label="Email" value={booking.email} />
              <InfoRow icon={Phone} label="Phone" value={booking.phone} />

              {booking.user && (
                <div className="pt-4 border-t">
                  <p className="text-sm text-muted-foreground mb-2">
                    Registered account
                  </p>
                  <p className="font-medium mb-0">{booking.user.name}</p>
                  <p className="text-sm text-muted-foreground break-words">
                    {booking.user.email}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default BookingView;
