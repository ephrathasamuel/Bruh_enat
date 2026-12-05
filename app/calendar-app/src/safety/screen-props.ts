// Every screen inside the safety space gets these props (lanes B and C export a component that takes them;
// lane A adds the tile in SafetySpace.tsx). Read and write her data only through session; never localStorage.
import type { SafetyData, SafetySession } from '../../../shared/types';

export interface SafetyScreenProps {
  session: SafetySession;
  data: SafetyData;
  /** Save her changed data (writes the vault, then updates the screen). */
  onData(next: SafetyData): Promise<void>;
  /** Call right before her own Call, SMS, location or share, so that one leave does not lock (rule 17). */
  expectLeave(): void;
}
