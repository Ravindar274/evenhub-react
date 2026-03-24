const GAS_URL = import.meta.env.VITE_GAS_WEB_APP_URL;

async function call(action, data = {}) {
  try {
    const response = await fetch(GAS_URL, {
      method: "POST",
      headers: {
        "Content-Type": "text/plain;charset=utf-8",
      },
      body: JSON.stringify({ action, data }),
    });

    const result = await response.json();

    if (result.error) {
      throw new Error(result.error);
    }

    return result;
  } catch (err) {
    console.error(`API error [${action}]:`, err.message);
    throw err;
  }
}

// ─── Schools ──────────────────────────────────────────────
export function getSchools() {
  return call("getSchools");
}

// ─── Users ────────────────────────────────────────────────
export function registerUser(uid, email, role, school_id, profile) {
  return call("registerUser", { uid, email, role, school_id, profile });
}

export function getUser(uid) {
  return call("getUser", { uid });
}

export function getPendingUsers(role, school_id) {
  return call("getPendingUsers", { role, school_id });
}

export function approveUser(uid, approverRole) {
  return call("approveUser", { uid, approverRole });
}

export function rejectUser(uid, approverRole) {
  return call("rejectUser", { uid, approverRole });
}

export function getSchoolById(school_id) {
  return call("getSchoolById", { school_id });
}

export function addStudent(data) {
  return call("addStudent", data);
}

export function getStudentsByParent(parent_uid) {
  return call("getStudentsByParent", { parent_uid });
}

export function getPendingStudents(role, school_id) {
  return call("getPendingStudents", { role, school_id });
}

export function updateStudentStatus(student_id, status) {
  return call("updateStudentStatus", { student_id, status });
}