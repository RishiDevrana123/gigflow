import { isPriority, validateTaskDraft } from '../taskValidation';

const validDraft = {
  title: '  Deliver grocery order  ',
  description: '  Drop at 42 Palm Residency.  ',
  dueDate: '2026-12-20',
  priority: 'high',
};

describe('validateTaskDraft', () => {
  it('accepts a valid draft and trims text fields', () => {
    expect(validateTaskDraft(validDraft)).toEqual({
      success: true,
      data: {
        title: 'Deliver grocery order',
        description: 'Drop at 42 Palm Residency.',
        dueDate: '2026-12-20',
        priority: 'high',
      },
    });
  });

  it('defaults a missing description to an empty string', () => {
    const { description: _description, ...withoutDescription } = validDraft;
    void _description;

    const result = validateTaskDraft(withoutDescription);
    expect(result.success).toBe(true);
    if (result.success) expect(result.data.description).toBe('');
  });

  it('requires a title of at least 3 characters after trimming', () => {
    const result = validateTaskDraft({ ...validDraft, title: '  a ' });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.errors.title).toBe('Give your task a title (at least 3 characters)');
      expect(result.errors.description).toBeUndefined();
    }
  });

  it('enforces length limits', () => {
    const longTitle = validateTaskDraft({ ...validDraft, title: 'x'.repeat(81) });
    expect(longTitle.success).toBe(false);
    if (!longTitle.success) {
      expect(longTitle.errors.title).toBe('Keep the title under 80 characters');
    }

    const longDescription = validateTaskDraft({
      ...validDraft,
      description: 'x'.repeat(501),
    });
    expect(longDescription.success).toBe(false);
    if (!longDescription.success) {
      expect(longDescription.errors.description).toBe(
        'Keep the description under 500 characters',
      );
    }
  });

  it('validates the due date as a real calendar day', () => {
    for (const dueDate of ['2026-02-30', '20-12-2026', '', '2027-13-01']) {
      const result = validateTaskDraft({ ...validDraft, dueDate });
      expect(result.success).toBe(false);
      if (!result.success) expect(result.errors.dueDate).toBe('Choose a valid due date');
    }
  });

  it('rejects an unknown priority', () => {
    const result = validateTaskDraft({ ...validDraft, priority: 'critical' });
    expect(result.success).toBe(false);
    if (!result.success) expect(result.errors.priority).toBe('Choose a priority');
  });

  it('collects multiple field errors at once', () => {
    const result = validateTaskDraft({
      title: '',
      description: 'x'.repeat(501),
      dueDate: 'nope',
      priority: 'urgent',
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(Object.keys(result.errors).sort()).toEqual([
        'description',
        'dueDate',
        'priority',
        'title',
      ]);
    }
  });
});

describe('isPriority', () => {
  it('accepts only the three supported priorities', () => {
    expect(isPriority('low')).toBe(true);
    expect(isPriority('medium')).toBe(true);
    expect(isPriority('high')).toBe(true);
    expect(isPriority('urgent')).toBe(false);
    expect(isPriority(null)).toBe(false);
    expect(isPriority(2)).toBe(false);
  });
});
