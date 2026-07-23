/* ============================================================
   CUSTOMER SUPPORT DESK — MOCK DATA
   ============================================================ */

export type TicketStatus = 'Open' | 'In Progress' | 'Resolved' | 'Closed';
export type TicketCategory = 'Refund' | 'Technical' | 'Account' | 'Billing';

export type TicketPriority = 'Low' | 'Medium' | 'High' | 'Urgent';

export interface TicketMessage {
  id: number;
  sender: string;
  role: 'User' | 'CustomerCare' | 'System';
  text: string;
  timestamp: Date;
}

export interface SupportTicket {
  id: string;
  userEmail: string;
  userName: string;
  subject: string;
  category: TicketCategory;
  priority?: TicketPriority;
  status: TicketStatus;
  createdAt: Date;
  updatedAt: Date;
  messages: TicketMessage[];
  refundRequestedAmount?: number;
  gameTitle?: string;
  assignedAgentId?: string;
  assignedAgentName?: string;
  assignedAgentEmail?: string;
}

export const MOCK_TICKETS: SupportTicket[] = [
  {
    id: 'TICK-8041',
    userEmail: 'gamer@wasd.gg',
    userName: 'Demo Gamer',
    subject: 'Refund request for Neon Abyss II',
    category: 'Refund',
    priority: 'High',
    status: 'Open',
    gameTitle: 'Neon Abyss II',
    assignedAgentName: 'Support Agent (CC-AGENT-09)',
    refundRequestedAmount: 24.99,
    createdAt: new Date('2024-07-22T09:30:00'),
    updatedAt: new Date('2024-07-22T09:30:00'),
    messages: [
      {
        id: 1,
        sender: 'Demo Gamer',
        role: 'User',
        text: 'I purchased Neon Abyss II yesterday but it keeps crashing on startup with my GPU configuration. Requesting a refund to wallet balance.',
        timestamp: new Date('2024-07-22T09:30:00')
      }
    ]
  },
  {
    id: 'TICK-7932',
    userEmail: 'alex@gamer.io',
    userName: 'Alex Rivers',
    subject: 'Unable to connect to Starfield: Nexus multiplayer lobby',
    category: 'Technical',
    status: 'In Progress',
    gameTitle: 'Starfield: Nexus',
    createdAt: new Date('2024-07-21T14:15:00'),
    updatedAt: new Date('2024-07-21T16:00:00'),
    messages: [
      {
        id: 1,
        sender: 'Alex Rivers',
        role: 'User',
        text: 'Getting error code 502 whenever I try joining co-op games.',
        timestamp: new Date('2024-07-21T14:15:00')
      },
      {
        id: 2,
        sender: 'Support Agent',
        role: 'CustomerCare',
        text: 'Hello Alex, please check if port 7777 is open in your local firewall settings.',
        timestamp: new Date('2024-07-21T16:00:00')
      }
    ]
  },
  {
    id: 'TICK-7120',
    userEmail: 'sam@developer.com',
    userName: 'Sam Vance',
    subject: 'Double charge on wallet top-up transaction',
    category: 'Billing',
    status: 'Resolved',
    refundRequestedAmount: 50.00,
    createdAt: new Date('2024-07-15T11:00:00'),
    updatedAt: new Date('2024-07-16T10:30:00'),
    messages: [
      {
        id: 1,
        sender: 'Sam Vance',
        role: 'User',
        text: 'I was charged twice ₹50 on my credit card when adding funds.',
        timestamp: new Date('2024-07-15T11:00:00')
      },
      {
        id: 2,
        sender: 'Support Agent',
        role: 'CustomerCare',
        text: 'Verified duplicate charge. ₹50 credit issued back to your payment method.',
        timestamp: new Date('2024-07-16T10:30:00')
      }
    ]
  }
];
