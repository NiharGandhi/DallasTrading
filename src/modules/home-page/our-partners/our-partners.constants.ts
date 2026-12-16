import { IPartner } from "../../../services/strapiService";

export interface IOurPartnersProps {
  heading1?: string; heading2?: string; subtitle?: string; backgroundColor?: string; limit?: number;
  isSidePaddingNeeded?: boolean;
  partnersData: IPartner[];
  loader: boolean;
  fetchAsyncPartnersData: () => void;
}
export interface IOurPartnersStates {
  isMobileWidth: boolean;
  isDesktopWidth: boolean;
}
