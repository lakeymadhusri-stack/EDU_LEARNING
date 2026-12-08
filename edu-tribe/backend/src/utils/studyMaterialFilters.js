const normalizeClassLevel = (value) => {
  const normalized = value
    ?.trim()
    .toLowerCase()
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/\s+/g, " ");

  if (!normalized) return "";

  const classMatch = normalized.match(/^(?:class\s*)?(\d+)(?:st|nd|rd|th)?$/);
  if (classMatch) return `class ${Number(classMatch[1])}`;

  const rangeMatch = normalized.match(/^(?:class\s*)?(\d+)\s*-\s*(\d+)$/);
  if (rangeMatch) {
    return `class ${Number(rangeMatch[1])}-${Number(rangeMatch[2])}`;
  }

  return normalized;
};

const normalizeSubject = (value) => {
  const normalized = value?.trim().toLowerCase() || "";
  return ["math", "maths"].includes(normalized)
    ? "mathematics"
    : normalized;
};

export const isMaterialAllowedForClass = (material, selectedClass) => {
  const storedClass = normalizeClassLevel(material.classLevel);
  const selected = normalizeClassLevel(selectedClass);

  if (!storedClass) return true;
  if (!selected) return false;
  if (storedClass === selected) return true;

  const range = storedClass.match(/^class (\d+)-(\d+)$/);
  const selectedNumber = selected.match(/^class (\d+)$/);

  return Boolean(
    range &&
    selectedNumber &&
    Number(selectedNumber[1]) >= Number(range[1]) &&
    Number(selectedNumber[1]) <= Number(range[2])
  );
};

export const isMaterialAllowedForSubject = (material, selectedSubject) => {
  const selected = normalizeSubject(selectedSubject);
  if (!selected) return true;

  const stored = normalizeSubject(material.subject);
  return Boolean(stored && stored === selected);
};
