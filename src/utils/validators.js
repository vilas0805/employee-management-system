
export const getToday = () => new Date().toLocaleDateString("en-CA");

export function validateEmployee(form, employees, editingId = null) {
  const errors = {};
  const others = employees.filter(
    (e) => String(e.id) !== String(editingId)
  );

  const name = form.name.trim();
  if (!name) errors.name = "Name is required";
  else if (name.length < 3)
    errors.name = "Name must be at least 3 characters";

  const email = form.email.trim();
  if (!email) errors.email = "Email is required";
  else if (!/^\S+@\S+\.\S+$/.test(email))
    errors.email = "Enter a valid email";
  else if (
    others.some(
      (e) => e.email?.toLowerCase() === email.toLowerCase()
    )
  )
    errors.email = "This email is already used by another employee";

  if (!form.mobile.trim()) errors.mobile = "Mobile number is required";
  else if (!/^\d{10}$/.test(form.mobile.trim()))
    errors.mobile = "Mobile number must be exactly 10 digits";

  const empCode = form.empCode.trim();
  if (!empCode) errors.empCode = "Employee ID is required";
  else if (
    others.some(
      (e) => e.employee_id?.toLowerCase() === empCode.toLowerCase()
    )
  )
    errors.empCode = "This Employee ID already exists";

  if (!form.departmentId) errors.departmentId = "Select a department";

  if (!form.designation.trim())
    errors.designation = "Designation is required";

  if (!form.joiningDate) errors.joiningDate = "Joining date is required";
  else if (form.joiningDate > getToday())
    errors.joiningDate = "Joining date cannot be in the future";

  if (form.salary === "") errors.salary = "Salary is required";
  else if (isNaN(Number(form.salary)) || Number(form.salary) <= 0)
    errors.salary = "Salary must be greater than 0";

  if (!form.address.trim()) errors.address = "Address is required";
  else if (form.address.trim().length < 5)
    errors.address = "Enter the complete address";

  return errors;
}
