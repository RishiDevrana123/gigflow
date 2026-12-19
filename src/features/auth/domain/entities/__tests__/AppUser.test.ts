import { firstNameOf, initialsOf, type AppUser } from '../AppUser';

const base: AppUser = {
  id: 'user-1',
  email: 'alex.morgan@gigflow.app',
  displayName: 'Alex Morgan',
  photoUrl: null,
  createdAt: null,
};

describe('AppUser helpers', () => {
  it('derives a friendly first name', () => {
    expect(firstNameOf(base)).toBe('Alex');
    expect(firstNameOf({ ...base, displayName: '  Priya  ' })).toBe('Priya');
    expect(firstNameOf({ ...base, displayName: '   ' })).toBe('alex.morgan');
    expect(firstNameOf({ ...base, displayName: '', email: '' })).toBe('there');
    expect(firstNameOf(null)).toBe('there');
  });

  it('derives avatar initials', () => {
    expect(initialsOf(base)).toBe('AM');
    expect(initialsOf({ ...base, displayName: 'Priya' })).toBe('PR');
    expect(initialsOf({ ...base, displayName: '  priya   sharma  ' })).toBe('PS');
    expect(initialsOf({ ...base, displayName: 'Alex Rishi Morgan' })).toBe('AM');
    expect(initialsOf({ ...base, displayName: '', email: 'sam@example.com' })).toBe('SA');
    expect(initialsOf({ ...base, displayName: '', email: '' })).toBe('GF');
    expect(initialsOf(null)).toBe('GF');
  });
});
