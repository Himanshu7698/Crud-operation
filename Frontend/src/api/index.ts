import type { JobFormValues, LoginFormValues, SignupFormValues } from "../types";
import HttpService from "./interceptors";

// auth api
export const LoginApi = async (values: LoginFormValues) => await HttpService.post("/login", values);
export const SignupApi = async (values: SignupFormValues) => await HttpService.post("/register", values);

// job api
export const JobCreateApi = async (values: FormData) => await HttpService.post("/job", values);
export const JobUpdateApi = async (id: string, body: FormData) => await HttpService.put(`/job/${id}`, body);
export const JobDeleteApi = async (id: string) => await HttpService.delete(`/job/${id}`);
export const JobListApi = async ({ queryKey }: { queryKey: [string, number, string] }) => {
    const [, page, search] = queryKey;
    return await HttpService.get(
        `/job?limit=10&page=${page}&search=${search}`
    );
};
export const JobListByIdApi = async (id: string) => await HttpService.get(`/job/${id}`);