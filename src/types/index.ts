import type {
  User,
  Contact,
  Company,
  Deal,
  Task,
  Activity,
  Document,
  Note,
  Role,
  ContactStatus,
  CompanySize,
  DealStage,
  Priority,
  TaskStatus,
  ActivityType,
  DocumentCategory,
} from "@/generated/prisma";

// Re-export Prisma enums as TypeScript types
export type { Role, ContactStatus, CompanySize, DealStage, Priority, TaskStatus, ActivityType, DocumentCategory };

// Aliases for ergonomics
export type UserRole = Role;
export type TaskPriority = Priority;

// Re-export Prisma base model types
export type { User, Contact, Company, Deal, Task, Activity, Document, Note };

// Enum value constants for runtime use
export const USER_ROLES = {
  ADMIN: "ADMIN",
  MANAGER: "MANAGER",
  AGENT: "AGENT",
} as const satisfies Record<string, Role>;

export const CONTACT_STATUSES = {
  LEAD: "LEAD",
  ACTIVE: "ACTIVE",
  INACTIVE: "INACTIVE",
  CUSTOMER: "CUSTOMER",
} as const satisfies Record<string, ContactStatus>;

export const COMPANY_SIZES = {
  STARTUP: "STARTUP",
  SMALL: "SMALL",
  MEDIUM: "MEDIUM",
  LARGE: "LARGE",
  ENTERPRISE: "ENTERPRISE",
} as const satisfies Record<string, CompanySize>;

export const DEAL_STAGES = {
  LEAD: "LEAD",
  QUALIFIED: "QUALIFIED",
  PROPOSAL: "PROPOSAL",
  NEGOTIATION: "NEGOTIATION",
  WON: "WON",
  LOST: "LOST",
} as const satisfies Record<string, DealStage>;

export const TASK_PRIORITIES = {
  LOW: "LOW",
  MEDIUM: "MEDIUM",
  HIGH: "HIGH",
  URGENT: "URGENT",
} as const satisfies Record<string, Priority>;

export const TASK_STATUSES = {
  PENDING: "PENDING",
  IN_PROGRESS: "IN_PROGRESS",
  COMPLETED: "COMPLETED",
  CANCELLED: "CANCELLED",
} as const satisfies Record<string, TaskStatus>;

export const ACTIVITY_TYPES = {
  CALL: "CALL",
  EMAIL: "EMAIL",
  MEETING: "MEETING",
  NOTE: "NOTE",
  TASK: "TASK",
} as const satisfies Record<string, ActivityType>;

export const DOCUMENT_CATEGORIES = {
  CONTRACT: "CONTRACT",
  PROPOSAL: "PROPOSAL",
  INVOICE: "INVOICE",
  PRESENTATION: "PRESENTATION",
  REPORT: "REPORT",
  OTHER: "OTHER",
} as const satisfies Record<string, DocumentCategory>;

// ─── Lightweight / basic types (no deep nesting) ────────────────────────────

export type UserPublic = Omit<User, "password">;

/** Minimal contact shape used inside nested relations to avoid circular depth. */
export type ContactBasic = {
  id: string;
  firstName: string;
  lastName: string;
  email: string | null;
  phone: string | null;
  position: string | null;
  status: ContactStatus;
};

/** Minimal company shape used inside nested relations to avoid circular depth. */
export type CompanyBasic = {
  id: string;
  name: string;
  industry: string | null;
  size: CompanySize | null;
  website?: string | null;
  email?: string | null;
  phone?: string | null;
};

// Legacy summary aliases (kept for backwards compatibility)
export type ContactSummary = ContactBasic & { email: string | null };
export type DealSummary = Pick<Deal, "id" | "title" | "value" | "stage" | "probability" | "closeDate">;
export type TaskSummary = Pick<Task, "id" | "title" | "priority" | "status" | "dueDate">;
export type CompanySummary = Pick<Company, "id" | "name" | "industry" | "website">;

// ─── Relation types ──────────────────────────────────────────────────────────

export type ContactWithRelations = Contact & {
  company: Company | null;
  owner: UserPublic;
  deals: Deal[];
  tasks: Task[];
  activities: Activity[];
  documents: Document[];
  notes: Note[];
  _count?: {
    deals: number;
    tasks: number;
    activities: number;
    notes: number;
  };
};

export type DealWithRelations = Deal & {
  contact: ContactBasic | null;
  company: CompanyBasic | null;
  owner: UserPublic;
  tasks?: TaskSummary[];
  activities?: Activity[];
  notes?: Note[];
  _count?: {
    tasks: number;
    activities: number;
    notes: number;
  };
};

export type CompanyWithRelations = Company & {
  contacts: Contact[];
  deals: Deal[];
  notes?: Note[];
  _count: {
    contacts: number;
    deals: number;
    notes?: number;
  };
};

export type TaskWithRelations = Task & {
  assignee: UserPublic;
  contact?: ContactBasic | null;
  deal?: DealSummary | null;
};

export type ActivityWithRelations = Activity & {
  user: UserPublic;
  contact?: ContactBasic | null;
  deal?: DealSummary | null;
};

export type DocumentWithRelations = Document & {
  uploadedBy: UserPublic;
};

export type NoteWithRelations = Note & {
  contact?: ContactBasic | null;
  company?: CompanyBasic | null;
  deal?: DealSummary | null;
};

// ─── Auth & Session ──────────────────────────────────────────────────────────

/** Spec-named alias (uppercase). */
export interface JWTPayload {
  userId: string;
  email: string;
  name: string;
  role: Role;
}

/** Camel-case alias kept for internal use. */
export type JwtPayload = JWTPayload;

export interface AuthSession {
  user: UserPublic;
  token: string;
  expiresAt: Date;
}

// ─── API response wrappers ───────────────────────────────────────────────────

/**
 * Discriminated-union API response — exactly one of `data` or `error` is
 * present, making it easy to narrow at call sites.
 */
export type ApiResponse<T> =
  | { data: T; error?: never }
  | { data?: never; error: string };

/** Paginated variant — always carries `data` alongside pagination metadata. */
export interface PaginatedApiResponse<T = unknown> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  error?: never;
}

// ─── Dashboard ───────────────────────────────────────────────────────────────

export interface DashboardStats {
  totalContacts: number;
  totalCompanies: number;
  totalDeals: number;
  totalTasks: number;
  wonDeals: number;
  totalRevenue: number;
  dealsByStage: Record<DealStage, number>;
  contactsByStatus: Record<ContactStatus, number>;
}

// ─── Form input types ────────────────────────────────────────────────────────

export interface LoginInput {
  email: string;
  password: string;
}

export interface RegisterInput {
  email: string;
  password: string;
  name: string;
  role?: Role;
}

export interface CreateContactInput {
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  position?: string;
  status?: ContactStatus;
  companyId?: string;
  ownerId?: string;
}

export type UpdateContactInput = Partial<CreateContactInput>;

export interface CreateCompanyInput {
  name: string;
  industry?: string;
  website?: string;
  phone?: string;
  email?: string;
  address?: string;
  size?: CompanySize;
}

export type UpdateCompanyInput = Partial<CreateCompanyInput>;

export interface CreateDealInput {
  title: string;
  value?: number;
  stage?: DealStage;
  probability?: number;
  closeDate?: string | Date;
  contactId?: string;
  companyId?: string;
  ownerId?: string;
}

export type UpdateDealInput = Partial<CreateDealInput>;

export interface CreateTaskInput {
  title: string;
  description?: string;
  dueDate?: string | Date;
  priority?: TaskPriority;
  status?: TaskStatus;
  contactId?: string;
  dealId?: string;
  assigneeId?: string;
}

export type UpdateTaskInput = Partial<CreateTaskInput>;

export interface CreateActivityInput {
  type: ActivityType;
  subject: string;
  description?: string;
  date: string | Date;
  contactId?: string;
  dealId?: string;
  userId?: string;
}

export interface CreateNoteInput {
  content: string;
  contactId?: string;
  companyId?: string;
  dealId?: string;
}

export type UpdateNoteInput = Partial<CreateNoteInput>;

// ─── Filter / query types ────────────────────────────────────────────────────

export interface ContactFilters {
  status?: ContactStatus;
  companyId?: string;
  ownerId?: string;
  search?: string;
}

export interface DealFilters {
  stage?: DealStage;
  ownerId?: string;
  contactId?: string;
  companyId?: string;
  search?: string;
}

export interface TaskFilters {
  status?: TaskStatus;
  priority?: TaskPriority;
  assigneeId?: string;
  contactId?: string;
  dealId?: string;
  search?: string;
}

export interface DocumentFilters {
  category?: DocumentCategory;
  uploadedById?: string;
  search?: string;
}

export interface PaginationParams {
  page?: number;
  pageSize?: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

// ─── Kanban board types ──────────────────────────────────────────────────────

export interface KanbanColumn {
  stage: DealStage;
  deals: DealWithRelations[];
  totalValue: number;
  count: number;
}

export interface KanbanBoard {
  columns: KanbanColumn[];
}
