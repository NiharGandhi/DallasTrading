import { IPageData } from "../../services/cmsService";

export interface ICareerOpportunitiesProps {
  page: IPageData | null;
  fetchAsyncPage: (args: { slug: string; preview?: boolean }) => void;
}
export interface ICareerOpportunitiesStates {}
