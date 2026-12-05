export const dimensionIds = ['sanctuary','autonomy','order','mastery','discovery','creation','connection','meaning'] as const;
export type Dimension = typeof dimensionIds[number];
export type Vector = Record<Dimension, number>;
export type Answer = string | string[] | number | { state: number; need: number };
export type Answers = Record<string, Answer>;
export interface Option { id: string; text: string; weights: Partial<Vector> }
export interface Question { id: string; section: number; text: string; subtitle?: string; type: 'choice'|'multi'|'pace'|'state'; layer: 'trait'|'imagery'|'interest'|'pace'|'state'; image: string; options: Option[]; dimension?: Dimension; needPrompt?: string; skippable: boolean; scoring: 'weighted-choice'|'independent-scales'|'none'; maxSelections?: number; exclusiveOption?: string }
export interface Experience { pace: number; complexity: number; cognitive: number; challenge: number; failure: number; competition: number; social: number; timePressure: number; freedom: number; narrative: number; comfort: number; creative: number; pause: number; emotion: number; minutes: number; daily: number; online: boolean; rewardLoop: number }
export interface Game { id: string; name: string; english: string; description: string; category: string; platforms: string[]; mode: 'solo'|'both'|'coop'|'online'; dimensions: Vector; experience: Experience; risk: string; advice: string; url: string; source: string; verified: boolean; updated: string; cover: string }
export interface Profile { trait: Vector; state: Vector; explicit: Vector; need: Vector; evidence: Record<Dimension, number>; answered: number; stateAnswered: number; top: Dimension[] }
export interface Match { game: Game; current: number; longTerm: number; penalty: number; reasons: Dimension[]; traitReasons: Dimension[]; conflicts: string[] }
export interface Recommendations { now: Match[]; longTerm: Match[]; explore: Match[]; eligible: number }
export interface Feedback { id: string; gameId: string; date: string; before: number[]; after: number[]; expected: string; tired: string; ended: string }
