export interface ReviewResult {
    grade: number; // 0-5 (0=Fail, 3=Pass, 4=Good, 5=Easy)
}

export interface CardState {
    interval: number; // Days
    repetitions: number;
    easeFactor: number;
}

// Initial state for a new card
export const initialCardState: CardState = {
    interval: 0,
    repetitions: 0,
    easeFactor: 2.5,
};

/**
 * Calculates the next review schedule using the SM-2 algorithm.
 * @param current Current state of the card
 * @param grade Performance rating (0-5)
 * @returns New state and due date
 */
export function calculateReview(current: CardState, grade: number): { state: CardState; due: Date } {
    let { interval, repetitions, easeFactor } = current;

    if (grade >= 3) {
        if (repetitions === 0) {
            interval = 1;
        } else if (repetitions === 1) {
            interval = 6;
        } else {
            interval = Math.round(interval * easeFactor);
        }
        repetitions += 1;
    } else {
        repetitions = 0;
        interval = 1;
    }

    easeFactor = easeFactor + (0.1 - (5 - grade) * (0.08 + (5 - grade) * 0.02));
    if (easeFactor < 1.3) easeFactor = 1.3;

    const due = new Date();
    due.setDate(due.getDate() + interval);

    return {
        state: {
            interval,
            repetitions,
            easeFactor,
        },
        due,
    };
}
