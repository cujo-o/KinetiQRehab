const STORAGE_KEY = "kq_user";

// Mock users — replace with real API calls once backend is ready
const MOCK_USERS = [
  { id: "p1", name: "Amara Osei", email: "amara@example.com", password: "patient123", role: "patient", avatar: null },
  { id: "c1", name: "Dr. Fatima Nkosi", email: "fatima@example.com", password: "clinician123", role: "clinician", avatar: null },
];

export const authService = {
  login(email, password) {
    const user = MOCK_USERS.find(u => u.email === email && u.password === password);
    if (!user) throw new Error("Invalid email or password.");
    const { password: _, ...safe } = user;
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(safe));
    return safe;
  },

  register({ name, email, password, role }) {
    if (MOCK_USERS.find(u => u.email === email)) throw new Error("Email already registered.");
    const newUser = { id: `u${Date.now()}`, name, email, role, avatar: null };
    MOCK_USERS.push({ ...newUser, password });
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(newUser));
    return newUser;
  },

  logout() {
    sessionStorage.removeItem(STORAGE_KEY);
  },

  getSession() {
    try { return JSON.parse(sessionStorage.getItem(STORAGE_KEY)); }
    catch { return null; }
  },
};
