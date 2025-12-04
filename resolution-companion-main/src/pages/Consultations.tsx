import { useState, useEffect } from "react";
import { format, addDays, isBefore, startOfDay } from "date-fns";
import { CalendarDays, Clock, Video, MapPin, ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface Consultation {
  id: string;
  date: string;
  time_slot: string;
  mode: string;
  notes: string;
  status: string;
  created_at: string;
}

const timeSlots = [
  "9:00 AM",
  "10:00 AM",
  "11:00 AM",
  "2:00 PM",
  "3:00 PM",
  "4:00 PM",
];

export default function Consultations() {
  const { user } = useAuth();
  const [consultations, setConsultations] = useState<Consultation[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [timeSlot, setTimeSlot] = useState("");
  const [mode, setMode] = useState("Online");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    if (user) {
      fetchConsultations();
    }
  }, [user]);

  const fetchConsultations = async () => {
    const { data, error } = await supabase
      .from("consultations")
      .select("*")
      .eq("user_id", user?.id)
      .order("date", { ascending: true });

    if (error) {
      console.error("Error fetching consultations:", error);
    } else {
      setConsultations(data || []);
    }
    setLoading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDate || !timeSlot) {
      toast.error("Please select a date and time");
      return;
    }

    setSubmitting(true);
    const { error } = await supabase.from("consultations").insert({
      user_id: user?.id,
      date: format(selectedDate, "yyyy-MM-dd"),
      time_slot: timeSlot,
      mode,
      notes,
      status: "Pending",
    });

    setSubmitting(false);

    if (error) {
      toast.error("Failed to book consultation");
      console.error(error);
      return;
    }

    toast.success("Consultation booked successfully!");
    setSelectedDate(null);
    setTimeSlot("");
    setNotes("");
    fetchConsultations();
  };

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const days: (Date | null)[] = [];

    // Add empty slots for days before the first day of the month
    for (let i = 0; i < firstDay.getDay(); i++) {
      days.push(null);
    }

    // Add all days of the month
    for (let i = 1; i <= lastDay.getDate(); i++) {
      days.push(new Date(year, month, i));
    }

    return days;
  };

  const isDateDisabled = (date: Date) => {
    return isBefore(date, startOfDay(new Date()));
  };

  const upcomingConsultations = consultations.filter(
    (c) => new Date(c.date) >= startOfDay(new Date())
  );

  const pastConsultations = consultations.filter(
    (c) => new Date(c.date) < startOfDay(new Date())
  );

  return (
    <Layout>
      <div className="mx-auto max-w-6xl px-4 py-8">
        <h1 className="text-3xl font-bold text-foreground mb-2">
          Book a Consultation
        </h1>
        <p className="text-muted-foreground mb-8">
          Schedule a personalized session with our wellness expert.
        </p>

        <div className="grid gap-8 lg:grid-cols-2">
          {/* Booking Form */}
          <div className="space-y-6">
            <div className="rounded-2xl bg-card p-6 shadow-sm border border-border">
              <h2 className="text-xl font-semibold text-card-foreground mb-6">
                Select a Date
              </h2>

              {/* Calendar */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <button
                    onClick={() =>
                      setCurrentMonth(
                        new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1)
                      )
                    }
                    className="p-2 rounded-lg hover:bg-muted transition-colors"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <h3 className="text-lg font-semibold">
                    {format(currentMonth, "MMMM yyyy")}
                  </h3>
                  <button
                    onClick={() =>
                      setCurrentMonth(
                        new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1)
                      )
                    }
                    className="p-2 rounded-lg hover:bg-muted transition-colors"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </div>

                <div className="grid grid-cols-7 gap-1 text-center">
                  {["S", "M", "T", "W", "T", "F", "S"].map((day) => (
                    <div
                      key={day}
                      className="py-2 text-sm font-medium text-muted-foreground"
                    >
                      {day}
                    </div>
                  ))}
                  {getDaysInMonth(currentMonth).map((date, index) => (
                    <button
                      key={index}
                      onClick={() => date && !isDateDisabled(date) && setSelectedDate(date)}
                      disabled={!date || isDateDisabled(date)}
                      className={`py-2 rounded-lg text-sm font-medium transition-colors ${
                        !date
                          ? ""
                          : isDateDisabled(date)
                          ? "text-muted-foreground/50 cursor-not-allowed"
                          : selectedDate &&
                            date.toDateString() === selectedDate.toDateString()
                          ? "bg-primary text-primary-foreground"
                          : "hover:bg-muted text-foreground"
                      }`}
                    >
                      {date?.getDate()}
                    </button>
                  ))}
                </div>
              </div>

              {selectedDate && (
                <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                  <div className="p-3 rounded-lg bg-primary/10 text-primary text-sm font-medium">
                    Selected: {format(selectedDate, "EEEE, MMMM d, yyyy")}
                  </div>

                  <div className="space-y-2">
                    <Label>Time Slot</Label>
                    <Select value={timeSlot} onValueChange={setTimeSlot}>
                      <SelectTrigger>
                        <SelectValue placeholder="Choose a time" />
                      </SelectTrigger>
                      <SelectContent>
                        {timeSlots.map((slot) => (
                          <SelectItem key={slot} value={slot}>
                            {slot}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Consultation Mode</Label>
                    <Select value={mode} onValueChange={setMode}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Online">Online (Video Call)</SelectItem>
                        <SelectItem value="In-person">In-person</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Notes (Optional)</Label>
                    <Textarea
                      placeholder="Any specific topics you'd like to discuss..."
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      rows={3}
                    />
                  </div>

                  <Button
                    type="submit"
                    size="lg"
                    className="w-full"
                    disabled={submitting || !timeSlot}
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                        Booking...
                      </>
                    ) : (
                      "Book Consultation"
                    )}
                  </Button>
                </form>
              )}
            </div>
          </div>

          {/* Consultations List */}
          <div className="space-y-6">
            {/* Upcoming */}
            <div className="rounded-2xl bg-card p-6 shadow-sm border border-border">
              <h2 className="text-xl font-semibold text-card-foreground mb-4 flex items-center gap-2">
                <CalendarDays className="h-5 w-5 text-primary" />
                Upcoming Consultations
              </h2>
              {loading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-6 w-6 animate-spin text-primary" />
                </div>
              ) : upcomingConsultations.length === 0 ? (
                <p className="text-muted-foreground text-center py-8">
                  No upcoming consultations
                </p>
              ) : (
                <div className="space-y-4">
                  {upcomingConsultations.map((consultation) => (
                    <div
                      key={consultation.id}
                      className="flex items-start gap-4 p-4 rounded-xl bg-muted/50"
                    >
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                        {consultation.mode === "Online" ? (
                          <Video className="h-5 w-5" />
                        ) : (
                          <MapPin className="h-5 w-5" />
                        )}
                      </div>
                      <div className="flex-1">
                        <p className="font-semibold text-foreground">
                          {format(new Date(consultation.date), "EEEE, MMM d")}
                        </p>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Clock className="h-3 w-3" />
                          {consultation.time_slot}
                          <span className="px-2 py-0.5 rounded-full bg-primary/10 text-primary text-xs font-medium">
                            {consultation.status}
                          </span>
                        </div>
                        {consultation.notes && (
                          <p className="mt-2 text-sm text-muted-foreground">
                            {consultation.notes}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Past */}
            {pastConsultations.length > 0 && (
              <div className="rounded-2xl bg-card p-6 shadow-sm border border-border">
                <h2 className="text-xl font-semibold text-card-foreground mb-4">
                  Past Consultations
                </h2>
                <div className="space-y-4">
                  {pastConsultations.map((consultation) => (
                    <div
                      key={consultation.id}
                      className="flex items-start gap-4 p-4 rounded-xl bg-muted/30 opacity-70"
                    >
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-muted text-muted-foreground">
                        {consultation.mode === "Online" ? (
                          <Video className="h-5 w-5" />
                        ) : (
                          <MapPin className="h-5 w-5" />
                        )}
                      </div>
                      <div>
                        <p className="font-semibold text-foreground">
                          {format(new Date(consultation.date), "EEEE, MMM d")}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {consultation.time_slot} • {consultation.status}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}