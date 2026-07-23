import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule, DatePipe, CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ComplaintService, CC_AGENTS, CcAgent } from '../../core/services/complaint.service';
import { SupportTicket, TicketStatus, TicketCategory, TicketPriority } from './support.data';
import { FaultyTerminalComponent } from '../../shared/components/faulty-terminal/faulty-terminal.component';

@Component({
  selector: 'app-support',
  standalone: true,
  imports: [CommonModule, DatePipe, CurrencyPipe, FormsModule, FaultyTerminalComponent],
  templateUrl: './support.component.html',
  styleUrl: './support.component.css'
})
export class SupportComponent implements OnInit {
  auth = inject(AuthService);
  complaints = inject(ComplaintService);
  private route = inject(ActivatedRoute);

  /* ---- VIEW STATE ---- */
  activeFilter = signal<'All' | TicketStatus>('All');
  selectedTicket = signal<SupportTicket | null>(null);
  replyText = signal<string>('');

  /* ---- RAISE COMPLAINT MODAL ---- */
  showRaiseModal = signal<boolean>(false);
  newSubject = signal<string>('');
  newGameTitle = signal<string>('');
  newCategory = signal<TicketCategory>('Technical');
  newPriority = signal<TicketPriority>('Medium');
  newMessage = signal<string>('');
  newRefundAmount = signal<number | null>(null);

  /* ---- TOAST ---- */
  toastMessage = signal<string>('');

  /* ---- ROLE CHECKS ---- */
  readonly isStaff = computed(() =>
    this.auth.currentRole() === 'CustomerCare' || this.auth.currentRole() === 'Admin'
  );

  /* ---- TICKET COUNTS (from shared service) ---- */
  readonly openCount       = this.complaints.openCount;
  readonly inProgressCount = this.complaints.inProgressCount;
  readonly resolvedCount   = this.complaints.resolvedCount;

  /* ---- FILTERED VISIBLE TICKETS ---- */
  readonly filteredTickets = computed(() => {
    let list: SupportTicket[];

    if (this.isStaff()) {
      // CC Staff sees all tickets (or only assigned-to-them)
      list = this.complaints.tickets();
    } else {
      // Regular user sees only their own tickets
      list = this.complaints.tickets().filter(
        t => t.userEmail === this.auth.currentUser().email
      );
    }

    const filter = this.activeFilter();
    return filter === 'All' ? list : list.filter(t => t.status === filter);
  });

  /* ---- CC AGENTS (for sidebar info) ---- */
  readonly ccAgents = CC_AGENTS;

  ngOnInit(): void {
    // Auto-select first ticket visible to this user
    const first = this.filteredTickets()[0] ?? null;
    this.selectedTicket.set(first);

    // If came from Store with ?game=Title, open raise modal pre-filled
    this.route.queryParams.subscribe(params => {
      if (params['game']) {
        this.openRaiseModal(params['game']);
      }
    });
  }

  /* ---- RAISE MODAL ---- */
  openRaiseModal(gameTitle?: string): void {
    this.newGameTitle.set(gameTitle ?? '');
    this.showRaiseModal.set(true);
  }

  closeRaiseModal(): void {
    this.showRaiseModal.set(false);
  }

  submitComplaint(): void {
    const subject = this.newSubject().trim();
    const msgText = this.newMessage().trim();
    if (!subject || !msgText) return;

    const user = this.auth.currentUser();

    const newTicket = this.complaints.submitComplaint({
      userEmail: user.email,
      userName: user.displayName,
      subject,
      category: this.newCategory(),
      priority: this.newPriority(),
      gameTitle: this.newGameTitle(),
      messageText: msgText,
      refundAmount: this.newRefundAmount() ?? undefined
    });

    // Select the new ticket immediately
    this.selectedTicket.set(newTicket);

    // Reset form
    this.newSubject.set('');
    this.newMessage.set('');
    this.newRefundAmount.set(null);
    this.showRaiseModal.set(false);

    this.toastMessage.set(
      `Complaint #${newTicket.id} submitted & auto-assigned to ${newTicket.assignedAgentName}!`
    );
    setTimeout(() => this.toastMessage.set(''), 5000);
  }

  /* ---- FILTER ---- */
  setFilter(filter: 'All' | TicketStatus): void {
    this.activeFilter.set(filter);
  }

  selectTicket(ticket: SupportTicket): void {
    this.selectedTicket.set(ticket);
    this.replyText.set('');
  }

  /* ---- CC STAFF ACTIONS ---- */
  sendReply(): void {
    const ticket = this.selectedTicket();
    const text = this.replyText().trim();
    if (!ticket || !text) return;

    const user = this.auth.currentUser();
    const role = this.isStaff() ? 'CustomerCare' : 'User';

    this.complaints.addReply(ticket.id, user.displayName, role as 'CustomerCare' | 'User', text);
    this.replyText.set('');

    // Re-sync selected ticket
    const updated = this.complaints.tickets().find(t => t.id === ticket.id) ?? null;
    this.selectedTicket.set(updated);
  }

  resolveTicket(ticket: SupportTicket): void {
    this.complaints.resolveTicket(ticket.id, this.auth.currentUser().displayName);
    const updated = this.complaints.tickets().find(t => t.id === ticket.id) ?? null;
    this.selectedTicket.set(updated);
    this.toastMessage.set(`Ticket ${ticket.id} marked as Resolved.`);
    setTimeout(() => this.toastMessage.set(''), 3500);
  }

  issueRefundCredit(ticket: SupportTicket): void {
    this.complaints.issueRefund(ticket.id, this.auth.currentUser().displayName);
    const updated = this.complaints.tickets().find(t => t.id === ticket.id) ?? null;
    this.selectedTicket.set(updated);
    this.toastMessage.set(`Refund of ₹${ticket.refundRequestedAmount?.toFixed(2)} issued to ${ticket.userEmail}.`);
    setTimeout(() => this.toastMessage.set(''), 4000);
  }

  statusBadgeClass(status: TicketStatus): string {
    switch (status) {
      case 'Open':        return 'badge-danger';
      case 'In Progress': return 'badge-warning';
      case 'Resolved':    return 'badge-success';
      case 'Closed':      return 'badge-muted';
    }
  }

  priorityClass(p?: string): string {
    switch (p) {
      case 'Urgent': return 'priority-urgent';
      case 'High':   return 'priority-high';
      case 'Medium': return 'priority-medium';
      default:       return 'priority-low';
    }
  }
}
