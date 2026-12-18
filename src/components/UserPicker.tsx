"use client";

type UserOption = { id: string; email: string };

type Props = {
  currentUserId: string;
  users: UserOption[];
  selectedUserId: string;
  onChange: (userId: string) => void;
};

export function UserPicker({ currentUserId, users, selectedUserId, onChange }: Props) {
  return (
    <div className="user-picker" data-testid="user-picker">
      <label htmlFor="view-user">View tasks for</label>
      <select
        id="view-user"
        data-testid="user-picker-select"
        value={selectedUserId}
        onChange={(e) => onChange(e.target.value)}
      >
        <option value={currentUserId}>Me</option>
        {users.map((u) => (
          <option key={u.id} value={u.id}>
            {u.email}
          </option>
        ))}
      </select>
    </div>
  );
}
