"use client";

import { useState, useEffect, useMemo } from "react";
import axios from "axios";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../components/ui/Card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../components/ui/Table";
import Button from "../../components/ui/Button";
import Badge from "../../components/ui/Badge";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../../components/ui/Dialog";
import StatsCard from "../../components/common/Card";
import { Star, Eye, MessageSquare, ThumbsUp, User, Trash2 } from "lucide-react";
import Swal from "sweetalert2";

const API =
  "https://jumeirah.premierwebtechservices.com/backend/api/admin/testimonials";

const TestimonialsPage = () => {
  const [loading, setLoading] = useState(true);
  const [testimonials, setTestimonials] = useState([]);
  const [selectedTestimonial, setSelectedTestimonial] = useState(null);
  const [showViewDialog, setShowViewDialog] = useState(false);

  const [selectedIds, setSelectedIds] = useState([]); // bulk selection
  const [deleting, setDeleting] = useState(false);

  /* ---------- Fetch ---------- */
  const fetchTestimonials = async () => {
    try {
      setLoading(true);
      const res = await axios.get(API);

      if (res.data.success) {
        const mapped = res.data.data.map((item) => ({
          id: item.id,
          booking_id: item.booking_id,
          service_id: item.service_id,
          user_id: item.user_id,
          service_name: item.service?.service_name || "",
          booking_name: item.booking?.name || "",
          user_name: item.user?.name || "",
          rating: item.rating || 0,
          comment: item.comment || "", // raw value (fallback text is applied in the UI only)
          verified: Number(item.is_verified) === 1,
          status: item.status,
          date: item.created_at,
        }));

        setTestimonials(mapped);
      } else {
        setTestimonials([]);
      }
      setSelectedIds([]);
    } catch (err) {
      console.error("Failed to load testimonials", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTestimonials();
  }, []);

  /* ---------- Status update ---------- */
  const handleInlineStatusUpdate = async (id, status, rating, comment) => {
    try {
      await axios.put(`${API}/${id}`, {
        rating,
        comment,
        review: comment, // kept for backends that expect "review"
        status,
      });

      setTestimonials((prev) =>
        prev.map((t) => (t.id === id ? { ...t, status } : t)),
      );
      setSelectedTestimonial((prev) =>
        prev && prev.id === id ? { ...prev, status } : prev,
      );

      Swal.fire("Updated!", `Review ${status}`, "success");
    } catch (error) {
      console.error(error);
      Swal.fire("Error", "Failed to update status", "error");
    }
  };

  /* ---------- Selection ---------- */
  const allSelected =
    testimonials.length > 0 && selectedIds.length === testimonials.length;

  const toggleSelectAll = () => {
    setSelectedIds(allSelected ? [] : testimonials.map((t) => t.id));
  };

  const toggleSelectOne = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  /* ---------- Delete (single) ---------- */
  const handleDelete = async (id) => {
    const confirm = await Swal.fire({
      title: "Delete testimonial?",
      text: "This action cannot be undone.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#dc2626",
      confirmButtonText: "Yes, delete",
    });

    if (!confirm.isConfirmed) return;

    try {
      setDeleting(true);
      await axios.delete(`${API}/${id}`);

      setTestimonials((prev) => prev.filter((t) => t.id !== id));
      setSelectedIds((prev) => prev.filter((x) => x !== id));

      if (selectedTestimonial?.id === id) {
        setShowViewDialog(false);
        setSelectedTestimonial(null);
      }

      Swal.fire("Deleted!", "Testimonial has been deleted.", "success");
    } catch (error) {
      console.error(error);
      Swal.fire("Error", "Failed to delete testimonial", "error");
    } finally {
      setDeleting(false);
    }
  };

  /* ---------- Delete (bulk) ---------- */
  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) return;

    const confirm = await Swal.fire({
      title: `Delete ${selectedIds.length} testimonial${
        selectedIds.length > 1 ? "s" : ""
      }?`,
      text: "This action cannot be undone.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#dc2626",
      confirmButtonText: "Yes, delete all",
    });

    if (!confirm.isConfirmed) return;

    setDeleting(true);

    // Uses the single-delete endpoint for each id.
    // If your backend has a bulk endpoint, replace this with one request.
    const results = await Promise.allSettled(
      selectedIds.map((id) => axios.delete(`${API}/${id}`)),
    );

    const deletedIds = [];
    const failedIds = [];

    results.forEach((r, i) => {
      if (r.status === "fulfilled") deletedIds.push(selectedIds[i]);
      else failedIds.push(selectedIds[i]);
    });

    setTestimonials((prev) => prev.filter((t) => !deletedIds.includes(t.id)));
    setSelectedIds(failedIds); // keep failed ones selected so you can retry
    setDeleting(false);

    if (failedIds.length === 0) {
      Swal.fire(
        "Deleted!",
        `${deletedIds.length} testimonial(s) deleted.`,
        "success",
      );
    } else {
      Swal.fire(
        "Partly done",
        `${deletedIds.length} deleted, ${failedIds.length} failed.`,
        "warning",
      );
    }
  };

  /* ---------- UI helpers ---------- */
  const renderStars = (rating) => (
    <div className="flex">
      {[...Array(5)].map((_, i) => (
        <Star
          key={i}
          className={`h-4 w-4 ${
            i < rating ? "text-yellow-400 fill-current" : "text-gray-300"
          }`}
        />
      ))}
    </div>
  );

  const getStatusBadge = (status) => {
    if (status === "approved")
      return <Badge className="bg-green-100 text-green-800">Approved</Badge>;
    if (status === "pending")
      return <Badge className="bg-yellow-100 text-yellow-800">Pending</Badge>;
    return <Badge className="bg-red-100 text-red-800">Rejected</Badge>;
  };

  const statusSelectClass = (status) =>
    `px-3 py-1 rounded-full text-xs font-semibold border outline-none cursor-pointer capitalize ${
      status === "pending"
        ? "bg-yellow-100 text-yellow-700 border-yellow-300"
        : status === "approved"
          ? "bg-green-100 text-green-700 border-green-300"
          : "bg-red-100 text-red-700 border-red-300"
    }`;

  const averageRating = useMemo(
    () =>
      testimonials.length
        ? (
            testimonials.reduce((a, b) => a + b.rating, 0) / testimonials.length
          ).toFixed(1)
        : 0,
    [testimonials],
  );

  return (
    <div className="space-y-6 bg-white">
      <div>
        <h1 className="text-3xl font-bold dark:text-white">
          Testimonials Management
        </h1>
        <p className="text-muted-foreground">
          Manage customer testimonials & feedback
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Total Testimonials"
          value={testimonials.length}
          icon={<MessageSquare />}
        />
        <StatsCard
          title="Approved"
          value={testimonials.filter((t) => t.status === "approved").length}
          icon={<ThumbsUp />}
        />
        <StatsCard
          title="Verified"
          value={testimonials.filter((t) => t.verified).length}
          icon={<User />}
        />
        <StatsCard
          title="Average Rating"
          value={averageRating}
          icon={<Star />}
        />
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <CardTitle>Testimonials</CardTitle>
              <CardDescription>
                Customer service feedback & ratings
              </CardDescription>
            </div>

            {/* Bulk action bar */}
            {selectedIds.length > 0 && (
              <div className="flex items-center gap-3">
                <span className="text-sm text-gray-600">
                  {selectedIds.length} selected
                </span>

                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setSelectedIds([])}
                  disabled={deleting}
                >
                  Clear
                </Button>

                <Button
                  size="sm"
                  onClick={handleBulkDelete}
                  disabled={deleting}
                  className="bg-red-600 text-white hover:bg-red-700"
                >
                  <Trash2 className="h-4 w-4 mr-1" />
                  {deleting ? "Deleting..." : "Delete Selected"}
                </Button>
              </div>
            )}
          </div>
        </CardHeader>

        <CardContent className="overflow-x-auto">
          {loading ? (
            <div className="text-center py-6 text-muted-foreground">
              Loading testimonials...
            </div>
          ) : (
            <Table className="min-w-[800px]">
              <TableHeader>
                <TableRow>
                  <TableHead className="w-10">
                    <input
                      type="checkbox"
                      aria-label="Select all"
                      checked={allSelected}
                      onChange={toggleSelectAll}
                      disabled={testimonials.length === 0}
                      className="h-4 w-4 cursor-pointer accent-[#00CED1]"
                    />
                  </TableHead>
                  <TableHead>Service</TableHead>
                  <TableHead>Rating</TableHead>
                  <TableHead>Comment</TableHead>
                  <TableHead>Verified</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {testimonials.length > 0 ? (
                  testimonials.map((t) => (
                    <TableRow
                      key={t.id}
                      className={selectedIds.includes(t.id) ? "bg-blue-50" : ""}
                    >
                      <TableCell>
                        <input
                          type="checkbox"
                          aria-label={`Select testimonial ${t.id}`}
                          checked={selectedIds.includes(t.id)}
                          onChange={() => toggleSelectOne(t.id)}
                          className="h-4 w-4 cursor-pointer accent-[#00CED1]"
                        />
                      </TableCell>

                      <TableCell className="max-w-[160px] truncate">
                        {t.service_name || `Service #${t.service_id}`}
                      </TableCell>

                      <TableCell>{renderStars(t.rating)}</TableCell>

                      <TableCell className="max-w-xs truncate">
                        {t.comment || "No Comment"}
                      </TableCell>

                      <TableCell>
                        {t.verified ? (
                          <Badge className="bg-green-100 text-green-800">
                            Yes
                          </Badge>
                        ) : (
                          <Badge className="bg-gray-100 text-gray-700">
                            No
                          </Badge>
                        )}
                      </TableCell>

                      <TableCell>
                        <select
                          value={t.status}
                          onChange={(e) =>
                            handleInlineStatusUpdate(
                              t.id,
                              e.target.value,
                              t.rating,
                              t.comment,
                            )
                          }
                          className={statusSelectClass(t.status)}
                        >
                          <option value="pending">pending</option>
                          <option value="approved">approved</option>
                          <option value="rejected">rejected</option>
                        </select>
                      </TableCell>

                      <TableCell>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            aria-label="Preview"
                            onClick={() => {
                              setSelectedTestimonial(t);
                              setShowViewDialog(true);
                            }}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>

                          <Button
                            size="sm"
                            variant="outline"
                            aria-label="Delete"
                            disabled={deleting}
                            onClick={() => handleDelete(t.id)}
                            className="text-red-600 border-red-300 hover:bg-red-50"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center">
                      No testimonials found
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Preview Dialog */}
      <Dialog open={showViewDialog} onOpenChange={setShowViewDialog}>
        <DialogContent className="max-w-lg bg-white">
          <DialogHeader>
            <DialogTitle>Testimonial Details</DialogTitle>
          </DialogHeader>

          {selectedTestimonial && (
            <div className="space-y-4">
              {/* Rating */}
              <div className="flex items-center gap-3">
                {renderStars(selectedTestimonial.rating)}
                <span className="text-sm font-semibold text-gray-700">
                  {selectedTestimonial.rating} / 5
                </span>
              </div>

              {/* Comment */}
              <div className="p-4 rounded-xl bg-gray-50 border text-gray-800 whitespace-pre-wrap break-words max-h-48 overflow-y-auto">
                {selectedTestimonial.comment || "No Comment"}
              </div>

              {/* Meta */}
              <div className="grid grid-cols-3 gap-4 text-sm">
                <div className="border-r-2">
                  <p className="text-gray-500 mb-0">Service</p>
                  <p className="font-medium break-words">
                    {selectedTestimonial.service_name ||
                      `#${selectedTestimonial.service_id}`}
                  </p>
                </div>

                <div className="border-r-2">
                  <p className="text-gray-500 mb-0">Booking</p>
                  <p className="font-medium break-words">
                    {selectedTestimonial.booking_name
                      ? ` - ${selectedTestimonial.booking_name}`
                      : ""}
                  </p>
                </div>

                <div>
                  <p className="text-gray-500 mb-0">User Name</p>
                  <p className="font-medium">{selectedTestimonial.user_name}</p>
                </div>
              </div>

              {/* Status */}
              <div className="flex items-center gap-3">
                <span className="text-sm text-gray-500">Status</span>
                <select
                  value={selectedTestimonial.status}
                  onChange={(e) =>
                    handleInlineStatusUpdate(
                      selectedTestimonial.id,
                      e.target.value,
                      selectedTestimonial.rating,
                      selectedTestimonial.comment,
                    )
                  }
                  className={statusSelectClass(selectedTestimonial.status)}
                >
                  <option value="pending">pending</option>
                  <option value="approved">approved</option>
                  <option value="rejected">rejected</option>
                </select>
              </div>
            </div>
          )}

          <DialogFooter className="gap-2">
            <Button onClick={() => setShowViewDialog(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default TestimonialsPage;
