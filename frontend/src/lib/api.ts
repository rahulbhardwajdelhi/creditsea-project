const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public data?: unknown
  ) {
    super(message);
  }
}

async function request<T>(
  path: string,
  options: RequestInit = {},
  token?: string | null
): Promise<T> {
  const headers: HeadersInit = {
    ...(options.body instanceof FormData
      ? {}
      : { "Content-Type": "application/json" }),
    ...(options.headers || {}),
  };
  if (token) {
    (headers as Record<string, string>)["Authorization"] = `Bearer ${token}`;
  }

  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, {
      ...options,
      headers,
    });
  } catch {
    throw new ApiError(
      "Backend is not running. Double-click START.bat in the project folder, wait 10 seconds, then refresh.",
      0
    );
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new ApiError(
      data.message || "Request failed",
      res.status,
      data
    );
  }
  return data as T;
}

export const api = {
  signup: (email: string, password: string) =>
    request<{ token: string; user: import("./types").User }>("/auth/signup", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),

  login: (email: string, password: string) =>
    request<{ token: string; user: import("./types").User }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),

  me: (token: string) =>
    request<{ user: import("./types").User }>("/auth/me", {}, token),

  saveProfile: (
    token: string,
    body: {
      fullName: string;
      pan: string;
      dateOfBirth: string;
      monthlySalary: number;
      employmentMode: string;
    }
  ) =>
    request("/borrower/profile", {
      method: "POST",
      body: JSON.stringify(body),
    }, token),

  uploadSlip: (token: string, file: File) => {
    const form = new FormData();
    form.append("salarySlip", file);
    return request("/borrower/salary-slip", { method: "POST", body: form }, token);
  },

  calculate: (amount: number, tenureDays: number) =>
    request<{
      simpleInterest: number;
      totalRepayment: number;
      interestRate: number;
    }>(`/borrower/calculate?amount=${amount}&tenureDays=${tenureDays}`),

  apply: (token: string, amount: number, tenureDays: number) =>
    request("/borrower/apply", {
      method: "POST",
      body: JSON.stringify({ amount, tenureDays }),
    }, token),

  borrowerStatus: (token: string) =>
    request<{ user: import("./types").User; latestLoan: import("./types").Loan | null }>(
      "/borrower/status",
      {},
      token
    ),

  salesLeads: (token: string) =>
    request<{ leads: import("./types").Lead[] }>("/dashboard/sales/leads", {}, token),

  sanctionLoans: (token: string) =>
    request<{ loans: import("./types").Loan[] }>("/dashboard/sanction/loans", {}, token),

  approveLoan: (token: string, id: string) =>
    request(`/dashboard/sanction/loans/${id}/approve`, { method: "POST" }, token),

  rejectLoan: (token: string, id: string, reason: string) =>
    request(`/dashboard/sanction/loans/${id}/reject`, {
      method: "POST",
      body: JSON.stringify({ reason }),
    }, token),

  disbursementLoans: (token: string) =>
    request<{ loans: import("./types").Loan[] }>(
      "/dashboard/disbursement/loans",
      {},
      token
    ),

  disburseLoan: (token: string, id: string) =>
    request(`/dashboard/disbursement/loans/${id}/disburse`, { method: "POST" }, token),

  collectionLoans: (token: string) =>
    request<{ loans: import("./types").Loan[] }>(
      "/dashboard/collection/loans",
      {},
      token
    ),

  recordPayment: (
    token: string,
    loanId: string,
    body: { utrNumber: string; amount: number; paymentDate: string }
  ) =>
    request(`/dashboard/collection/loans/${loanId}/payments`, {
      method: "POST",
      body: JSON.stringify(body),
    }, token),
};
