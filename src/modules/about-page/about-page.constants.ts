import { IPageData } from "../../services/cmsService";

export interface IAboutPageProps {
  page: IPageData | null;
  fetchAsyncPage: (args: { slug: string; preview?: boolean }) => void;
}
export interface IAboutPageStates {}
