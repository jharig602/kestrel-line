/** Which files are one person's: what they take with them to a friend's game, and get back from it. Second copies and the market stay at home. */
export const theirs = (file, id) => new RegExp(`^(profiles/${id}\\.json|clock/${id}\\.json|raids/${id}(\\.\\d+)?\\.json)$`).test(file);
