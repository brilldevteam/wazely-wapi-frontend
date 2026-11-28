"use client";

import { useMemo, useState } from "react";
import { ArrowRightLeft, Building2, Loader2, Search, UserRound } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/src/elements/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/src/elements/ui/dialog";
import { Input } from "@/src/elements/ui/input";
import { Textarea } from "@/src/elements/ui/textarea";
import {
  useGetConversationTransferOptionsQuery,
  useTransferConversationMutation,
} from "@/src/redux/api/chatApi";
import { cn } from "@/src/lib/utils";

type DestinationType = "agent" | "team";

interface Props {
  contactId: string;
  phoneNumberId: string;
  currentAgentId?: string | null;
  currentAgentName?: string | null;
  onTransferred: () => void;
}

const ProfileTransferConversation = ({
  contactId,
  phoneNumberId,
  currentAgentId,
  currentAgentName,
  onTransferred,
}: Props) => {
  const [open, setOpen] = useState(false);
  const [type, setType] = useState<DestinationType>("agent");
  const [destinationId, setDestinationId] = useState("");
  const [search, setSearch] = useState("");
  const [note, setNote] = useState("");
  const { data, isLoading } = useGetConversationTransferOptionsQuery(undefined, { skip: !open });
  const [transfer, { isLoading: isTransferring }] = useTransferConversationMutation();

  const agents = useMemo(() => {
    const query = search.trim().toLowerCase();
    return (data?.data.agents || []).filter((agent) => {
      if (String(agent._id) === String(currentAgentId || "")) return false;
      return !query || [agent.name, agent.email, agent.team_id?.name].some((value) => value?.toLowerCase().includes(query));
    });
  }, [currentAgentId, data?.data.agents, search]);

  const teams = useMemo(() => {
    const query = search.trim().toLowerCase();
    return (data?.data.teams || []).filter((team) => !query || team.name.toLowerCase().includes(query));
  }, [data?.data.teams, search]);

  const choices = type === "agent"
    ? agents.map((agent) => ({
        id: agent._id,
        name: agent.name,
        subtitle: agent.team_id?.name || "No department",
        available: agent.is_online && agent.is_on_shift && agent.availability_status !== "away",
      }))
    : teams.map((team) => ({
        id: team._id,
        name: team.name,
        subtitle: team.description || "Transfer to this department's available queue",
        available: null,
      }));

  const reset = () => {
    setType("agent");
    setDestinationId("");
    setSearch("");
    setNote("");
  };

  const submit = async () => {
    if (!destinationId) return;
    try {
      const response = await transfer({
        contact_id: contactId,
        whatsapp_phone_number_id: phoneNumberId,
        destination_type: type,
        agent_id: type === "agent" ? destinationId : undefined,
        team_id: type === "team" ? destinationId : undefined,
        note: note.trim() || undefined,
      }).unwrap();
      toast.success(response.message);
      setOpen(false);
      reset();
      onTransferred();
    } catch (error: unknown) {
      const message = typeof error === "object" && error !== null && "data" in error
        ? (error as { data?: { message?: string } }).data?.message
        : null;
      toast.error(message || "Failed to transfer conversation");
    }
  };

  return (
    <div className="border-b border-gray-100 p-5 dark:border-(--card-border-color) dark:bg-(--table-hover)">
      <div className="mb-3 flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-slate-900 dark:text-white">Conversation assignment</p>
          <p className="mt-0.5 text-xs text-slate-500">
            {currentAgentName ? `Assigned to ${currentAgentName}` : "Currently unassigned"}
          </p>
        </div>
        <Dialog open={open} onOpenChange={(next) => { setOpen(next); if (!next) reset(); }}>
          <DialogTrigger asChild>
            <Button size="sm" className="gap-2">
              <ArrowRightLeft className="size-4" /> Transfer
            </Button>
          </DialogTrigger>
          <DialogContent className="max-h-[90vh] w-[calc(100%-1rem)] max-w-xl overflow-hidden p-0 sm:w-full">
            <DialogHeader className="border-b px-4 py-4 text-left dark:border-(--card-border-color) sm:px-6">
              <DialogTitle>Transfer conversation</DialogTitle>
              <DialogDescription>Choose a colleague or department. Department transfers use the configured availability and shift rules.</DialogDescription>
            </DialogHeader>

            <div className="space-y-4 overflow-y-auto px-4 py-1 sm:px-6">
              <div className="grid grid-cols-2 rounded-lg bg-slate-100 p-1 dark:bg-(--page-body-bg)">
                {(["agent", "team"] as DestinationType[]).map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => { setType(item); setDestinationId(""); }}
                    className={cn("flex min-h-10 items-center justify-center gap-2 rounded-md text-sm font-medium", type === item && "bg-white text-primary shadow-sm dark:bg-(--table-hover)")}
                  >
                    {item === "agent" ? <UserRound className="size-4" /> : <Building2 className="size-4" />}
                    {item === "agent" ? "Agent" : "Department"}
                  </button>
                ))}
              </div>

              <div className="relative">
                <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                <Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={`Search ${type === "agent" ? "agents" : "departments"}`} className="pl-9" />
              </div>

              <div className="max-h-64 space-y-2 overflow-y-auto pr-1">
                {isLoading ? (
                  <div className="flex justify-center py-10"><Loader2 className="size-5 animate-spin text-primary" /></div>
                ) : choices.length === 0 ? (
                  <p className="py-10 text-center text-sm text-slate-500">No available {type === "agent" ? "agents" : "departments"} found.</p>
                ) : choices.map((choice) => {
                  const selected = String(destinationId) === String(choice.id);
                  return (
                    <button
                      key={choice.id}
                      type="button"
                      onClick={() => setDestinationId(String(choice.id))}
                      className={cn("flex w-full items-center justify-between gap-3 rounded-lg border p-3 text-left transition-colors dark:border-(--card-border-color)", selected ? "border-primary bg-primary/5" : "hover:bg-slate-50 dark:hover:bg-(--table-hover)")}
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold">{choice.name}</p>
                        <p className="truncate text-xs text-slate-500">{choice.subtitle}</p>
                      </div>
                      {type === "agent" && (
                        <span className={cn("shrink-0 rounded-full px-2 py-1 text-[10px] font-semibold", choice.available ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700")}>{choice.available ? "Available" : "Unavailable"}</span>
                      )}
                    </button>
                  );
                })}
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-300">Transfer note (optional)</label>
                <Textarea value={note} onChange={(event) => setNote(event.target.value.slice(0, 500))} placeholder="Add context for the receiving agent" rows={3} />
                <p className="mt-1 text-right text-[10px] text-slate-400">{note.length}/500</p>
              </div>
            </div>

            <DialogFooter className="border-t px-4 py-4 dark:border-(--card-border-color) sm:px-6">
              <Button variant="outline" onClick={() => setOpen(false)} disabled={isTransferring}>Cancel</Button>
              <Button onClick={submit} disabled={!destinationId || isTransferring} className="gap-2">
                {isTransferring && <Loader2 className="size-4 animate-spin" />}
                Confirm transfer
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
};

export default ProfileTransferConversation;
