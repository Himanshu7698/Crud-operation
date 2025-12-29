import { Fragment, useEffect, useState } from "react";
import { FaEdit, FaPlus } from "react-icons/fa";
import { FaTrashCan } from "react-icons/fa6";
import { MdLogout } from "react-icons/md";
import { SiGoogledocs } from "react-icons/si";
import ReactPaginate from "react-paginate";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { JobDeleteApi, JobCreateApi, JobListApi, JobListByIdApi, JobUpdateApi } from "../../api/index";
import { useMutation, useQuery } from "@tanstack/react-query";
import { formatDateIST } from "../../helper/dateFormate";
import type { JobFormValues } from "../../types";
import { useFormik } from "formik";
import { createJobSchema, updateJobSchema } from "../../validations";
import { BiSolidShow } from "react-icons/bi";
import { useGlobalLoader } from "../../store";

export default function Job() {
    const [page, setPage] = useState<number>(1);
    const [search, setSearch] = useState<string>("");
    const [totalPage, setTotalPage] = useState<number | undefined>(undefined);
    const [jobData, setJobData] = useState<any[]>([]);
    const [debouncedSearch, setDebouncedSearch] = useState<string>("");
    const navigate = useNavigate();
    const [showCreateModal, setShowCreateModal] = useState<boolean>(false);
    const [showUpdateModal, setShowUpdateModal] = useState<boolean>(false);
    const [showDeleteModal, setShowDeleteModal] = useState<boolean>(false);
    const [showViewModal, setShowViewModal] = useState<boolean>(false);
    const [selectedId, setSelectedId] = useState<string>("");
    const setIsGlobalLoading = useGlobalLoader((state) => state.setIsLoading);
    const [createImagePreview, setCreateImagePreview] = useState<string | null>(null);
    const [updateImagePreview, setUpdateImagePreview] = useState<string | null>(null);

    const { data, isLoading, refetch } = useQuery({
        queryKey: ["get-job", page, debouncedSearch],
        queryFn: JobListApi,
        enabled: false,
    });

    useEffect(() => {
        if (data) {
            setTotalPage(data?.data?.totalPages);
            setJobData(data?.data?.data);
        }
    }, [data]);

    useEffect(() => {
        refetch();
    }, [page, debouncedSearch]);

    useEffect(() => {
        const handler = setTimeout(() => {
            if (debouncedSearch !== search) {
                setDebouncedSearch(search);
                if (page !== 1) {
                    setPage(1);
                }
            }
        }, 700);
        return () => {
            clearTimeout(handler);
        };
    }, [search]);

    const isDataAvailable = jobData && jobData.length > 0;

    const handleLogout = () => {
        localStorage.removeItem("token");
        toast.success("Logout successfully");
        navigate("/login");
    };

    const { data: viewData, refetch: refetchJobView, isFetching: viewJobLoading } = useQuery({
        queryKey: ["get-job-by-id", selectedId],
        queryFn: () => JobListByIdApi(selectedId),
        enabled: false
    });

    const ViewJobDetails = viewData?.data?.data;

    useEffect(() => {
        setIsGlobalLoading(viewJobLoading);
    }, [viewJobLoading]);


    // Delete-api
    const { mutate: deleteJob, isPending: deletingJob } = useMutation({
        mutationFn: JobDeleteApi,
        onSuccess: (res) => {
            toast.success(res?.data?.message || "Job deleted successfully");
            refetch();
            setShowDeleteModal(false);
        },
        onError: (error: any) => {
            toast.error(error?.response?.data?.message || "Failed to delete job");
            setShowDeleteModal(false);
        }
    });


    // Create-Api
    const { mutate } = useMutation({
        mutationFn: JobCreateApi,
        onSuccess: (res: any) => {
            toast.success(res.data.message || "Job create successfully");
            refetch();
            setShowCreateModal(false);
            resetCreateForm()
        },
        onError: (err: any) => {
            toast.error(err.response.data.message || "Failed to Job create");
            setShowCreateModal(false)
            resetCreateForm()
        },
    });

    const CreateFormik = useFormik<JobFormValues>({
        initialValues: {
            title: "",
            description: "",
            companyName: "",
            companyLogo: "",
            status: "open",
        },
        validationSchema: createJobSchema,
        onSubmit: (values: JobFormValues) => {
            const formData = new FormData();
            formData.append("title", values.title);
            formData.append("description", values.description);
            formData.append("companyName", values.companyName);
            formData.append("status", values.status);

            if (values.companyLogo) {
                formData.append("companyLogo", values.companyLogo);
            }

            mutate(formData);
        }
    });

    const {
        handleSubmit: handleCreateSubmit,
        handleChange: handleCreateChange,
        values: createValues,
        setFieldValue: setCreateFieldValue,
        errors: createErrors,
        setFieldTouched: setCreateFieldTouched,
        touched: createTouched,
        resetForm: resetCreateForm,
        isSubmitting: isCreateSubmitting
    } = CreateFormik;

    // Update-api
    const { mutate: UpdateJobApi } = useMutation({
        mutationFn: (data: { id: string; body: FormData }) => JobUpdateApi(data.id, data.body),
        onSuccess: (res: any) => {
            toast.success(res.data.message || "job update successfuly");
            refetch();
            setShowUpdateModal(false);
            resetUpdateForm()
        },
        onError: (err: any) => {
            toast.error(err.response.data.message || "Failed to job update");
            setShowUpdateModal(false)
            resetUpdateForm()
        },
    });

    const updateFormik = useFormik<JobFormValues>({
        enableReinitialize: true,
        initialValues: {
            title: ViewJobDetails?.title || "",
            description: ViewJobDetails?.description || "",
            companyName: ViewJobDetails?.companyName || "",
            companyLogo: "",
            status: ViewJobDetails?.status || "open",
        },
        validationSchema: updateJobSchema,
        onSubmit: (values: JobFormValues) => {
            const formData = new FormData();
            formData.append("title", values.title);
            formData.append("description", values.description);
            formData.append("companyName", values.companyName);
            formData.append("status", values.status);

            if (values.companyLogo) {
                formData.append("companyLogo", values.companyLogo);
            }
            UpdateJobApi({
                id: selectedId,
                body: formData,
            });
        }
    });

    const {
        handleSubmit: handleUpdateSubmit,
        handleChange: handleUpdateChange,
        values: updateValues,
        setFieldValue: setUpdateFieldValue,
        errors: updateErrors,
        setFieldTouched: setUpdateFieldTouched,
        touched: updateTouched,
        resetForm: resetUpdateForm,
        isSubmitting: isUpdateSubmitting
    } = updateFormik;

    useEffect(() => {
        if (ViewJobDetails?.companyLogo) {
            setUpdateImagePreview(
                `${import.meta.env.VITE_APP_API_Upload_URL}/uploads/${ViewJobDetails.companyLogo}`
            );
        }
    }, [ViewJobDetails]);

    return (
        <Fragment>
            <div className="dashboard-header py-4 bg-primary text-white mb-4 shadow-sm">
                <div className="container">
                    <div className="d-flex justify-content-between align-items-center">
                        <h1 className="h3 mb-0 fw-bold">
                            <SiGoogledocs /> Job Dashboard
                        </h1>
                        <button className="btn btn-light" onClick={handleLogout}>
                            <MdLogout />
                            Logout
                        </button>
                    </div>

                    <div className="mt-3 row g-2">
                        <div className="col-md-9">
                            <input
                                type="search"
                                className="form-control form-control-lg"
                                placeholder="Search job..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>

                        <div className="col-md-3">
                            <button
                                className="btn btn-success btn-lg w-100"
                                onClick={() => setShowCreateModal(true)}
                            >
                                <FaPlus /> Create
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <div className="container">
                <h4 className="mb-3 text-secondary">
                    Your jobs ({jobData?.length})
                </h4>
                <div className="card shadow-sm border-0 p-3">
                    <div className="table-responsive">
                        <table className="table table-hover align-middle mb-0">
                            <thead className="table-light">
                                <tr>
                                    <th>Sr no</th>
                                    <th>Title</th>
                                    <th>Description</th>
                                    <th>Status</th>
                                    <th>Created At</th>
                                    <th className="text-center" style={{ width: "150px" }}>Actions</th>
                                </tr>
                            </thead>

                            {!isLoading && isDataAvailable ? (
                                <tbody>
                                    {jobData.map((item: any, i: number) => (
                                        <tr key={i}>
                                            <td>{i + 1 + (page - 1) * 10}</td>
                                            <td>{item?.title || "-"}</td>
                                            <td>{item?.description || "-"}</td>
                                            <td>{item?.status || "-"}</td>
                                            <td>{formatDateIST(item?.createdAt)}</td>

                                            <td>
                                                <div className="my-2 d-flex justify-content-center align-items-center flex-grow-1">
                                                    <button className="bg-transparent border-0 p-0 ms-2"
                                                        onClick={() => {
                                                            setShowViewModal(true),
                                                                setSelectedId(item._id),
                                                                setIsGlobalLoading(true)
                                                            setTimeout(() => {
                                                                refetchJobView();
                                                            }, 0);
                                                        }}
                                                    >
                                                        <BiSolidShow className="h5 text-success mb-0 cursor-pointer" />
                                                    </button>
                                                    <button className="bg-transparent border-0 p-0 ms-2">
                                                        <FaEdit className="h5 text-primary mb-0 cursor-pointer"
                                                            onClick={() => {
                                                                setIsGlobalLoading(true)
                                                                setSelectedId(item._id),
                                                                    setShowUpdateModal(true)
                                                                setTimeout(() => {
                                                                    refetchJobView();
                                                                }, 0);
                                                            }}
                                                        />
                                                    </button>
                                                    <button className="bg-transparent border-0 p-0 mx-2">
                                                        <FaTrashCan
                                                            onClick={() => {
                                                                setSelectedId(item._id);
                                                                setShowDeleteModal(true);
                                                            }}
                                                            className="h6 text-danger mb-0 cursor-pointer" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            ) : null}
                        </table>
                        {(isLoading || !isDataAvailable) && (
                            <div className="p-5 text-center">
                                {isLoading ? (
                                    <>
                                        <i className="fa fa-spinner fa-spin fa-3x" style={{ color: "#0d6efd" }}></i>
                                        <p className="mt-3 text-muted">Loading job data...</p>
                                    </>
                                ) : (
                                    <div className="text-center text-muted py-4 fs-5">
                                        No Job found.
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>

                {/* Pagination */}
                {totalPage ? (
                    <div className="d-flex justify-content-center mt-4">
                        <ReactPaginate
                            breakLabel="..."
                            nextLabel="Next ›"
                            previousLabel="‹ Prev"
                            pageCount={totalPage}
                            onPageChange={(pageClicked) => setPage(pageClicked.selected + 1)}
                            containerClassName="pagination"
                            pageClassName="page-item"
                            pageLinkClassName="page-link"
                            previousClassName="page-item"
                            nextClassName="page-item"
                            previousLinkClassName="page-link"
                            nextLinkClassName="page-link"
                            activeClassName="active"
                            disabledClassName="disabled"
                            marginPagesDisplayed={1}
                            pageRangeDisplayed={2}
                        />
                    </div>
                ) : null}
            </div>

            {/* Create Modal */}
            {
                showCreateModal && (
                    <div
                        className="modal fade show"
                        style={{ display: "block", backgroundColor: "rgba(0,0,0,0.5)" }}
                    >
                        <div className="modal-dialog modal-dialog-centered modal-lg">
                            <div className="modal-content">
                                <div className="modal-header">
                                    <h5 className="modal-title">Create New Job</h5>
                                    <button
                                        type="button"
                                        className="btn-close"
                                        onClick={() => setShowCreateModal(false)}
                                    ></button>
                                </div>

                                <div className="modal-body">
                                    <form onSubmit={handleCreateSubmit} className="space-y-4">
                                        <div className="grid grid-cols-2 gap-4">
                                            {/* Title */}
                                            <div>
                                                <label className="w-100">Title</label>
                                                <input
                                                    type="text"
                                                    name="title"
                                                    value={createValues.title}
                                                    onChange={handleCreateChange}
                                                    onBlur={() => setCreateFieldTouched("title", true)}
                                                    className={`form-control mt-1 ${createErrors.title && createTouched.title ? 'border-danger' : ""}`}
                                                    placeholder="Enter a title"

                                                />
                                                {createErrors.title && createTouched.title && (
                                                    <p className="text-danger text-sm mt-1 mb-0">{createErrors.title}</p>
                                                )}
                                            </div>

                                            {/* Description */}
                                            <div>
                                                <label className="w-100 mt-2">Description</label>
                                                <input
                                                    type="text"
                                                    name="description"
                                                    value={createValues.description}
                                                    onChange={handleCreateChange}
                                                    onBlur={() => setCreateFieldTouched("description", true)}
                                                    className={`form-control mt-1 ${createErrors.description && createTouched.description ? 'border-danger' : ""}`}
                                                    placeholder="Enter a description"

                                                />
                                                {createErrors.description && createTouched.description && (
                                                    <p className="text-danger text-sm mt-1 mb-0">{createErrors.description}</p>
                                                )}
                                            </div>

                                            {/* Companyname */}
                                            <div>
                                                <label className="w-100 mt-2">Company Name</label>
                                                <input
                                                    type="text"
                                                    name="companyName"
                                                    value={createValues.companyName}
                                                    onChange={handleCreateChange}
                                                    onBlur={() => setCreateFieldTouched("companyName", true)}
                                                    className={`form-control mt-1 ${createErrors.description && createTouched.description ? 'border-danger' : ""}`}
                                                    placeholder="Enter company name"
                                                />
                                                {createErrors.description && createTouched.description && (
                                                    <p className="text-danger text-sm mt-1 mb-0">{createErrors.description}</p>
                                                )}
                                            </div>

                                            {/* Status */}
                                            <div>
                                                <label className="w-100 mt-2">Status</label>
                                                <select
                                                    name="status"
                                                    value={createValues.status}
                                                    onChange={handleCreateChange}
                                                    className="form-select shadow-none mt-1"
                                                    style={{
                                                        borderColor: createErrors.status && createTouched.status ? 'red' : '#D1D5DB',
                                                    }}
                                                >
                                                    <option value="open">Open</option>
                                                    <option value="closed">Close</option>
                                                </select>
                                                {createErrors.status && createTouched.status && (
                                                    <p className="text-red-600 text-sm mt-1">{createErrors.status}</p>
                                                )}
                                            </div>

                                            {/* Company Logo */}
                                            <div>
                                                <label className="w-100 mt-2">Company Logo</label>
                                                <input
                                                    type="file"
                                                    name="companyLogo"
                                                    accept="image/*"
                                                    className="form-control mt-1"
                                                    onChange={(event) => {
                                                        const file = event.currentTarget.files?.[0];
                                                        if (file) {
                                                            setCreateFieldValue("companyLogo", file);
                                                            setCreateImagePreview(URL.createObjectURL(file));
                                                        }
                                                    }}
                                                    onBlur={() => setCreateFieldTouched("companyLogo", true)}
                                                />
                                                {createErrors.companyLogo && createTouched.companyLogo && (
                                                    <p className="text-danger text-sm mt-1 mb-0">
                                                        {createErrors.companyLogo as string}
                                                    </p>
                                                )}
                                                {createImagePreview && (
                                                    <div className="mt-2">
                                                        <img
                                                            src={createImagePreview}
                                                            alt="Company Logo Preview"
                                                            style={{ width: "120px", height: "120px" }}
                                                        />
                                                    </div>
                                                )}

                                            </div>

                                        </div>

                                        {/* Footer */}
                                        <div className="d-flex justify-content-end mt-3">
                                            <button
                                                className="btn btn-secondary"
                                                type="button"
                                                onClick={() => {
                                                    setShowCreateModal(false);
                                                    resetCreateForm();
                                                }}
                                            >
                                                Cancel
                                            </button>

                                            <button
                                                className="btn btn-primary ms-2"
                                                type="submit"
                                                disabled={isCreateSubmitting}
                                            >
                                                {isCreateSubmitting ? (
                                                    <p>Submit...<span className="spinner-border spinner-border-sm"></span></p>
                                                ) : (
                                                    "Submit"
                                                )}
                                            </button>
                                        </div>
                                    </form>
                                </div>
                            </div>
                        </div>
                    </div>
                )
            }

            {/* View Modal */}
            {showViewModal && (
                <div
                    className="modal fade show"
                    style={{ display: "block", backgroundColor: "rgba(0,0,0,0.5)" }}
                >
                    <div className="modal-dialog modal-dialog-centered modal-lg">
                        <div className="modal-content">
                            {/* Header */}
                            <div className="modal-header">
                                <h5 className="modal-title">Job Details</h5>
                                <button
                                    type="button"
                                    className="btn-close"
                                    onClick={() => setShowViewModal(false)}
                                />
                            </div>

                            {/* Body */}
                            <div className="modal-body">
                                {viewJobLoading ? (
                                    <div className="text-center py-4">
                                        <span className="spinner-border text-primary" />
                                    </div>
                                ) : (
                                    <>
                                        <div className="row g-3">
                                            <div className="text-center">
                                                {/* Company Logo */}
                                                {ViewJobDetails?.companyLogo && (
                                                    <div className="mb-3">
                                                        <img
                                                            src={`${import.meta.env.VITE_APP_API_Upload_URL}/uploads/${ViewJobDetails.companyLogo}`}
                                                            alt="Company Logo"
                                                            className="img-fluid rounded-circle"
                                                            style={{ height: "100px", width: "100px" }}
                                                        />
                                                    </div>
                                                )}
                                            </div>
                                            <div className="col-sm-6">
                                                <strong>Title</strong>
                                                <p className="mb-1">{ViewJobDetails?.title || "-"}</p>
                                            </div>

                                            <div className="col-sm-6">
                                                <strong>Company Name</strong>
                                                <p className="mb-1">{ViewJobDetails?.companyName || "-"}</p>
                                            </div>

                                            <div className="col-sm-6">
                                                <strong>Description</strong>
                                                <p className="mb-1">{ViewJobDetails?.description || "-"}</p>
                                            </div>

                                            <div className="col-sm-6">
                                                <strong>Status</strong>
                                                <p className="mb-1">
                                                    <span
                                                        className={`badge ${ViewJobDetails?.status === "closed"
                                                            ? "bg-danger"
                                                            : "bg-success"
                                                            }`}
                                                    >
                                                        {ViewJobDetails?.status}
                                                    </span>
                                                </p>
                                            </div>

                                            <div className="col-sm-6">
                                                <strong>Created At</strong>
                                                <p className="mb-1">
                                                    {formatDateIST(ViewJobDetails?.createdAt)}
                                                </p>
                                            </div>

                                            <div className="col-sm-6">
                                                <strong>Updated At</strong>
                                                <p className="mb-1">
                                                    {formatDateIST(ViewJobDetails?.updatedAt)}
                                                </p>
                                            </div>
                                        </div>
                                    </>
                                )}
                            </div>

                            {/* Footer */}
                            <div className="modal-footer">
                                <button
                                    className="btn btn-secondary"
                                    onClick={() => setShowViewModal(false)}
                                >
                                    Close
                                </button>
                            </div>

                        </div>
                    </div>
                </div>
            )}

            {/* Update Modal */}
            {showUpdateModal && (
                <div
                    className="modal fade show"
                    style={{ display: "block", backgroundColor: "rgba(0,0,0,0.5)" }}
                >
                    <div className="modal-dialog modal-dialog-centered modal-lg">
                        <div className="modal-content">
                            <div className="modal-header">
                                <h5 className="modal-title">Update Job</h5>
                                <button
                                    type="button"
                                    className="btn-close"
                                    onClick={() => setShowUpdateModal(false)}
                                ></button>
                            </div>

                            <div className="modal-body">
                                <form onSubmit={handleUpdateSubmit} className="space-y-4">
                                    <div className="grid grid-cols-2 gap-4">
                                        {/* Title */}
                                        <div>
                                            <label className="w-100">Title</label>
                                            <input
                                                type="text"
                                                name="title"
                                                value={updateValues.title}
                                                onChange={handleUpdateChange}
                                                onBlur={() => setUpdateFieldValue("title", true)}
                                                className={`form-control mt-1 ${updateErrors.title && updateTouched.title ? 'border-danger' : ""}`}
                                                placeholder="Enter a title"

                                            />
                                            {updateErrors.title && updateTouched.title && (
                                                <p className="text-danger text-sm mt-1 mb-0">{updateErrors.title}</p>
                                            )}
                                        </div>

                                        {/* Description */}
                                        <div>
                                            <label className="w-100 mt-2">Description</label>
                                            <input
                                                type="text"
                                                name="description"
                                                value={updateValues.description}
                                                onChange={handleUpdateChange}
                                                onBlur={() => setUpdateFieldTouched("description", true)}
                                                className={`form-control mt-1 ${updateErrors.description && updateTouched.description ? 'border-danger' : ""}`}
                                                placeholder="Enter a description"

                                            />
                                            {updateErrors.description && updateTouched.description && (
                                                <p className="text-danger text-sm mt-1 mb-0">{updateErrors.description}</p>
                                            )}
                                        </div>

                                        {/* Companyname */}
                                        <div>
                                            <label className="w-100 mt-2">Company Name</label>
                                            <input
                                                type="text"
                                                name="companyName"
                                                value={updateValues.companyName}
                                                onChange={handleUpdateChange}
                                                onBlur={() => setUpdateFieldValue("companyName", true)}
                                                className={`form-control mt-1 ${updateErrors.description && updateTouched.description ? 'border-danger' : ""}`}
                                                placeholder="Enter company name"
                                            />
                                            {updateErrors.description && updateTouched.description && (
                                                <p className="text-danger text-sm mt-1 mb-0">{updateErrors.description}</p>
                                            )}
                                        </div>

                                        {/* Status */}
                                        <div>
                                            <label className="w-100 mt-2">Status</label>
                                            <select
                                                name="status"
                                                value={updateValues.status}
                                                onChange={handleUpdateChange}
                                                className="form-select shadow-none mt-1"
                                                style={{
                                                    borderColor: updateErrors.status && updateTouched.status ? 'red' : '#D1D5DB',
                                                }}
                                            >
                                                <option value="open">Open</option>
                                                <option value="closed">Close</option>
                                            </select>
                                            {updateErrors.status && updateTouched.status && (
                                                <p className="text-red-600 text-sm mt-1">{updateErrors.status}</p>
                                            )}
                                        </div>

                                        {/* Company Logo */}
                                        <div>
                                            <label className="w-100 mt-2">Company Logo</label>
                                            <input
                                                type="file"
                                                name="companyLogo"
                                                accept="image/*"
                                                className="form-control mt-1"
                                                onChange={(event: React.ChangeEvent<HTMLInputElement>) => {
                                                    const file = event.currentTarget.files?.[0];
                                                    if (file) {
                                                        setUpdateFieldValue("companyLogo", file);
                                                        const previewUrl = URL.createObjectURL(file);
                                                        setUpdateImagePreview(previewUrl);
                                                    }
                                                }}
                                            />
                                            {updateErrors.companyLogo && updateTouched.companyLogo && (
                                                <p className="text-danger text-sm mt-1 mb-0">
                                                    {updateErrors.companyLogo as string}
                                                </p>
                                            )}
                                        </div>
                                        {updateImagePreview && (
                                            <div className="mt-2">
                                                <img
                                                    src={updateImagePreview}
                                                    alt="Company Logo Preview"
                                                    className="img-thumbnail"
                                                    style={{ maxHeight: "120px" }}
                                                />
                                            </div>
                                        )}
                                    </div>

                                    {/* Footer */}
                                    <div className="d-flex justify-content-end mt-3">
                                        <button
                                            className="btn btn-secondary"
                                            type="button"
                                            onClick={() => {
                                                setShowUpdateModal(false);
                                                resetUpdateForm();
                                            }}
                                        >
                                            Cancel
                                        </button>

                                        <button
                                            className="btn btn-primary ms-2"
                                            type="submit"
                                            disabled={isUpdateSubmitting}
                                        >
                                            {isUpdateSubmitting ? (
                                                <p>Save...<span className="spinner-border spinner-border-sm"></span></p>
                                            ) : (
                                                "Save "
                                            )}
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Delete modal */}
            {showDeleteModal && (
                <div
                    className="modal fade show"
                    style={{ display: "block", backgroundColor: "rgba(0,0,0,0.5)" }}
                >
                    <div className="modal-dialog modal-dialog-centered">
                        <div className="modal-content">

                            {/* Header */}
                            <div className="modal-header">
                                <h5 className="modal-title text-danger">
                                    Delete Job
                                </h5>
                                <button
                                    type="button"
                                    className="btn-close"
                                    onClick={() => setShowDeleteModal(false)}
                                />
                            </div>

                            {/* Body */}
                            <div className="modal-body text-center">
                                <p className="mb-2 fw-semibold">
                                    Are you sure you want to delete this job?
                                </p>
                                <p className="text-muted mb-0">
                                    This action cannot be undone.
                                </p>
                            </div>

                            {/* Footer */}
                            <div className="modal-footer justify-content-end">
                                <button
                                    className="btn btn-secondary"
                                    onClick={() => setShowDeleteModal(false)}
                                    disabled={deletingJob}
                                >
                                    Cancel
                                </button>

                                <button
                                    className="btn btn-danger"
                                    disabled={deletingJob}
                                    onClick={() => deleteJob(selectedId)}
                                >
                                    {deletingJob ? (
                                        <>
                                            <span className="spinner-border spinner-border-sm me-2"></span>
                                            Deleting...
                                        </>
                                    ) : (
                                        "Yes, Delete"
                                    )}
                                </button>
                            </div>

                        </div>
                    </div>
                </div>
            )}


        </Fragment >
    );
}
