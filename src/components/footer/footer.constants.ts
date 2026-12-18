import { ISiteSettings } from "../../services/strapiService";

export interface IFooterProps {
  office?: import("../../utils/models/contact-us.model").IContactUsData;
  settings: ISiteSettings | null;
}
export interface IFooterStates {}
