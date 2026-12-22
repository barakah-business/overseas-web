import type { Access } from 'payload';

type RoleUser = { role?: string } | null | undefined;

export const roleOf = (req: { user?: unknown }): string | undefined =>
  (req.user as RoleUser)?.role;

export const isAdmin: Access = ({ req: { user } }) => roleOf({ user }) === 'admin';
export const isAdminOrEditor: Access = ({ req: { user } }) =>
  roleOf({ user }) === 'admin' || roleOf({ user }) === 'editor';
export const anyone: Access = () => true;
export const nobody: Access = () => false;

/** Public reads published docs only; signed-in editors/admins see drafts. */
export const publicReadPublished: Access = ({ req: { user } }) => {
  if (user && roleOf({ user })) return true;
  return { _status: { equals: 'published' } };
};
