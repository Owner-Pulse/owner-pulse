import { axiosPrivate } from "@/lib/axios.private";
import { schoolClosureService } from "@/services/school-closure.service";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";

const unwrapList = (data) => {
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.data?.data)) return data.data.data;
  if (Array.isArray(data)) return data;
  return [];
};

export const useGetSchoolClosures = (role, year, { enabled = true } = {}) => {
  const axiosInstance = axiosPrivate();

  const { data, isLoading, isFetching, isError, error, refetch } = useQuery({
    queryKey: ["school-closures", role, year],
    queryFn: () => schoolClosureService.list(axiosInstance, role, { year }),
    enabled: enabled && !!role && !!year,
  });

  return {
    data,
    closures: unwrapList(data),
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  };
};

export const useCreateSchoolClosure = (role) => {
  const queryClient = useQueryClient();
  const axiosInstance = axiosPrivate();

  const { mutateAsync: createClosure, isPending, isError, error } = useMutation({
    mutationKey: ["create-school-closure", role],
    mutationFn: (payload) => schoolClosureService.create(axiosInstance, role, payload),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["school-closures"] });
      toast.success(data?.message ?? "School closure created");
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message ?? "Failed to create school closure");
    },
  });

  return { createClosure, isPending, isError, error };
};

export const useUpdateSchoolClosure = (role) => {
  const queryClient = useQueryClient();
  const axiosInstance = axiosPrivate();

  const { mutateAsync: updateClosure, isPending, isError, error } = useMutation({
    mutationKey: ["update-school-closure", role],
    mutationFn: ({ id, data }) => schoolClosureService.update(axiosInstance, role, id, data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["school-closures"] });
      toast.success(data?.message ?? "School closure updated");
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message ?? "Failed to update school closure");
    },
  });

  return { updateClosure, isPending, isError, error };
};

export const useToggleSchoolClosure = (role) => {
  const queryClient = useQueryClient();
  const axiosInstance = axiosPrivate();

  const { mutateAsync: toggleClosure, isPending, isError, error } = useMutation({
    mutationKey: ["toggle-school-closure", role],
    mutationFn: (id) => schoolClosureService.toggle(axiosInstance, role, id),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["school-closures"] });
      toast.success(data?.message ?? "School closure updated");
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message ?? "Failed to toggle school closure");
    },
  });

  return { toggleClosure, isPending, isError, error };
};

export const useDeleteSchoolClosure = (role) => {
  const queryClient = useQueryClient();
  const axiosInstance = axiosPrivate();

  const { mutateAsync: deleteClosure, isPending, isError, error } = useMutation({
    mutationKey: ["delete-school-closure", role],
    mutationFn: (id) => schoolClosureService.remove(axiosInstance, role, id),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["school-closures"] });
      toast.success(data?.message ?? "School closure deleted");
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message ?? "Failed to delete school closure");
    },
  });

  return { deleteClosure, isPending, isError, error };
};

export const useGenerateSchoolClosures = (role) => {
  const queryClient = useQueryClient();
  const axiosInstance = axiosPrivate();

  const { mutateAsync: generateClosures, isPending, isError, error } = useMutation({
    mutationKey: ["generate-school-closures", role],
    mutationFn: (year) => schoolClosureService.generate(axiosInstance, role, year),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["school-closures"] });
      toast.success(data?.message ?? "Federal holidays generated");
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message ?? "Failed to generate federal holidays");
    },
  });

  return { generateClosures, isPending, isError, error };
};
