export type EventStatus = "active" | "completed" | "upcoming";

export type ApiUser = {
  id: string;
  email: string;
  name: string;
};

export type ApiEvent = {
  id: string;
  name: string;
  date: string;
  location: string;
  attendees: number;
  status: EventStatus;
};

export type ApiLog = {
  id: string;
  time: string;
  status: "SUCCESS" | "FAILED";
  msg: string;
  attendee: string;
};

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const MOCK_EVENTS: ApiEvent[] = [
  {
    id: "evt_001",
    name: "Tech Conference 2026",
    date: "March 25, 2026",
    location: "Convention Center",
    attendees: 1240,
    status: "active",
  },
  {
    id: "evt_002",
    name: "Product Launch",
    date: "March 28, 2026",
    location: "Theater A",
    attendees: 560,
    status: "upcoming",
  },
  {
    id: "evt_003",
    name: "Annual Gala",
    date: "March 20, 2026",
    location: "Ballroom",
    attendees: 285,
    status: "completed",
  },
  {
    id: "evt_004",
    name: "Workshop Series",
    date: "March 22, 2026",
    location: "Training Room",
    attendees: 95,
    status: "active",
  },
];

const MOCK_LOGS: Record<string, ApiLog[]> = {
  evt_001: [
    { id: "1", time: "22:14:05", status: "SUCCESS", msg: "ID: 99284 validated", attendee: "John Doe" },
    { id: "2", time: "22:12:10", status: "FAILED", msg: "Invalid QR format detected", attendee: "Unknown" },
    { id: "3", time: "22:10:45", status: "SUCCESS", msg: "ID: 85940 validated", attendee: "Jane Smith" },
    { id: "4", time: "22:08:20", status: "SUCCESS", msg: "ID: 72156 validated", attendee: "Mike Johnson" },
  ],
};

export async function apiLogin(email: string, password: string): Promise<ApiUser> {
  await delay(600);

  if (!email || !password) {
    throw new Error("Email and password are required");
  }

  if (password.length < 6) {
    throw new Error("Invalid credentials");
  }

  return {
    id: `user_${Date.now()}`,
    email,
    name: email.split("@")[0],
  };
}

export async function apiSignup(email: string, password: string, name: string): Promise<ApiUser> {
  await delay(700);

  if (!name || !email || !password) {
    throw new Error("All fields are required");
  }

  if (password.length < 6) {
    throw new Error("Password must be at least 6 characters");
  }

  return {
    id: `user_${Date.now()}`,
    email,
    name,
  };
}

export async function fetchEvents(): Promise<ApiEvent[]> {
  await delay(500);
  return [...MOCK_EVENTS];
}

export async function fetchEventById(eventId: string): Promise<ApiEvent> {
  await delay(450);

  const found = MOCK_EVENTS.find((event) => event.id === eventId);
  if (!found) {
    throw new Error("Event not found");
  }

  return found;
}

export async function fetchEventLogs(eventId: string): Promise<ApiLog[]> {
  await delay(500);
  return MOCK_LOGS[eventId] ?? [];
}
