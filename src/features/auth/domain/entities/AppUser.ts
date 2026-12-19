export interface AppUser {
  readonly id: string;
  readonly email: string;
  readonly displayName: string;
  readonly photoUrl: string | null;
  readonly createdAt: string | null;
}

export const firstNameOf = (user: AppUser | null): string => {
  if (!user) return 'there';
  const name = user.displayName.trim() || user.email.split('@')[0] || 'there';
  return name.split(/\s+/)[0] ?? name;
};

export const initialsOf = (user: AppUser | null): string => {
  if (!user) return 'GF';
  const source = user.displayName.trim() || user.email;
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'GF';
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return `${parts[0]![0]}${parts[parts.length - 1]![0]}`.toUpperCase();
};
