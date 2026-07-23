import { Injectable, signal, computed } from '@angular/core';
import { SupportTicket, TicketStatus, TicketCategory, TicketPriority, TicketMessage, MOCK_TICKETS } from '../../features/support/support.data';

/* ============================================================
   CC STAFF ROSTER (simulated agents pool for auto-assignment)
   ============================================================ */
export interface CcAgent {
  id: string;
  name: string;
  email: string;
  specialty: string;
  online: boolean;
  activeTickets: number;
}

export const CC_AGENTS: CcAgent[] = [
  { id: 'CC-AGENT-01', name: 'Priya Sharma', email: 'priya.cc@wasd.gg', specialty: 'Billing & Refunds', online: true, activeTickets: 2 },
  { id: 'CC-AGENT-04', name: 'Marcus Webb', email: 'marcus.cc@wasd.gg', specialty: 'Technical Issues', online: true, activeTickets: 1 },
  { id: 'CC-AGENT-07', name: 'Elena Rossi', email: 'elena.cc@wasd.gg', specialty: 'Account & Security', online: false, activeTickets: 0 },
  { id: 'CC-AGENT-09', name: 'Jordan Lee', email: 'jordan.cc@wasd.gg', specialty: 'General Support', online: true, activeTickets: 3 },
];

/* ============================================================
   COMPLAINT SERVICE — SINGLETON SHARED STATE
   ============================================================ */
@Injectable({ providedIn: 'root' })
export class ComplaintService {

  /** Master ticket list shared across all views */
  readonly tickets = signal<SupportTicket[]>([...MOCK_TICKETS]);

  /** Computed counts */
  readonly openCount       = computed(() => this.tickets().filter(t => t.status === 'Open').length);
  readonly inProgressCount = computed(() => this.tickets().filter(t => t.status === 'In Progress').length);
  readonly resolvedCount   = computed(() => this.tickets().filter(t => t.status === 'Resolved').length);
  readonly totalCount      = computed(() => this.tickets().length);

  /** -------------------------------------------------------
   *  AUTO-ASSIGNMENT
   *  Picks the online CC agent with the fewest active tickets.
   *  Falls back to round-robin if all offline.
   * ------------------------------------------------------- */
  private nextRoundRobin = 0;

  autoAssignAgent(category: TicketCategory): CcAgent {
    // Prefer specialist online agent
    const specialists = CC_AGENTS.filter(a => a.online);
    const specialistMap: Record<TicketCategory, string> = {
      'Billing': 'CC-AGENT-01',
      'Refund':  'CC-AGENT-01',
      'Technical': 'CC-AGENT-04',
      'Account':   'CC-AGENT-07',
    };
    const preferred = CC_AGENTS.find(a => a.id === specialistMap[category] && a.online);
    if (preferred) {
      preferred.activeTickets++;
      return preferred;
    }

    // Fallback: online agent with lowest load
    if (specialists.length > 0) {
      const sorted = [...specialists].sort((a, b) => a.activeTickets - b.activeTickets);
      sorted[0].activeTickets++;
      return sorted[0];
    }

    // Fallback: round-robin across all (even offline)
    const agent = CC_AGENTS[this.nextRoundRobin % CC_AGENTS.length];
    this.nextRoundRobin++;
    agent.activeTickets++;
    return agent;
  }

  /** -------------------------------------------------------
   *  SUBMIT a new complaint from a User
   * ------------------------------------------------------- */
  submitComplaint(params: {
    userEmail: string;
    userName: string;
    subject: string;
    category: TicketCategory;
    priority: TicketPriority;
    gameTitle: string;
    messageText: string;
    refundAmount?: number;
  }): SupportTicket {
    const agent = this.autoAssignAgent(params.category);
    const ticketId = 'TICK-' + Math.floor(1000 + Math.random() * 9000);

    const ticket: SupportTicket = {
      id: ticketId,
      userEmail: params.userEmail,
      userName: params.userName,
      subject: params.gameTitle ? `[${params.gameTitle}] ${params.subject}` : params.subject,
      category: params.category,
      priority: params.priority,
      status: 'Open',
      gameTitle: params.gameTitle || undefined,
      assignedAgentId: agent.id,
      assignedAgentName: `${agent.name} (${agent.id})`,
      assignedAgentEmail: agent.email,
      refundRequestedAmount: params.category === 'Refund' ? params.refundAmount : undefined,
      createdAt: new Date(),
      updatedAt: new Date(),
      messages: [
        {
          id: Date.now(),
          sender: params.userName,
          role: 'User',
          text: params.messageText,
          timestamp: new Date()
        },
        {
          id: Date.now() + 1,
          sender: 'System',
          role: 'System',
          text: `Ticket ${ticketId} auto-assigned to ${agent.name} (${agent.id}) · Specialty: ${agent.specialty}.`,
          timestamp: new Date()
        }
      ]
    };

    this.tickets.update(list => [ticket, ...list]);
    return ticket;
  }

  /** -------------------------------------------------------
   *  REPLY to a ticket (CC Staff or User)
   * ------------------------------------------------------- */
  addReply(ticketId: string, sender: string, role: 'User' | 'CustomerCare', text: string): void {
    const msg: TicketMessage = {
      id: Date.now(),
      sender,
      role,
      text,
      timestamp: new Date()
    };
    this.tickets.update(list => list.map(t => {
      if (t.id !== ticketId) return t;
      return {
        ...t,
        status: role === 'CustomerCare' ? 'In Progress' as TicketStatus : t.status,
        updatedAt: new Date(),
        messages: [...t.messages, msg]
      };
    }));
  }

  /** -------------------------------------------------------
   *  RESOLVE a ticket (CC Staff action)
   * ------------------------------------------------------- */
  resolveTicket(ticketId: string, agentName: string): void {
    this.tickets.update(list => list.map(t => {
      if (t.id !== ticketId) return t;
      const sysMsg: TicketMessage = {
        id: Date.now(),
        sender: 'System',
        role: 'System',
        text: `Ticket resolved by ${agentName}. Thank you for contacting WASD Support!`,
        timestamp: new Date()
      };
      return {
        ...t,
        status: 'Resolved' as TicketStatus,
        updatedAt: new Date(),
        messages: [...t.messages, sysMsg]
      };
    }));
    // Decrement agent active count
    const agent = CC_AGENTS.find(a => {
      const t = this.tickets().find(tk => tk.id === ticketId);
      return t && a.id === t.assignedAgentId;
    });
    if (agent && agent.activeTickets > 0) agent.activeTickets--;
  }

  /** -------------------------------------------------------
   *  ISSUE REFUND (CC Staff action)
   * ------------------------------------------------------- */
  issueRefund(ticketId: string, agentName: string): void {
    const ticket = this.tickets().find(t => t.id === ticketId);
    if (!ticket || !ticket.refundRequestedAmount) return;
    const sysMsg: TicketMessage = {
      id: Date.now(),
      sender: 'System',
      role: 'System',
      text: `Refund of ₹${ticket.refundRequestedAmount.toFixed(2)} approved and issued to ${ticket.userEmail}'s wallet by ${agentName}.`,
      timestamp: new Date()
    };
    this.tickets.update(list => list.map(t => {
      if (t.id !== ticketId) return t;
      return {
        ...t,
        status: 'Resolved' as TicketStatus,
        updatedAt: new Date(),
        messages: [...t.messages, sysMsg]
      };
    }));
  }

  /** -------------------------------------------------------
   *  GET tickets for a specific user (email)
   * ------------------------------------------------------- */
  getTicketsForUser(email: string): SupportTicket[] {
    return this.tickets().filter(t => t.userEmail === email);
  }

  /** -------------------------------------------------------
   *  GET tickets for a specific CC agent (by agentId)
   * ------------------------------------------------------- */
  getTicketsForAgent(agentId: string): SupportTicket[] {
    return this.tickets().filter(t => t.assignedAgentId === agentId);
  }
}
