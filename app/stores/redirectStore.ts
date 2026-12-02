export const useRedirects = defineStore("useRedirects", () => {
	const { create, close } = useModal();
	const { addToast } = useToast();
	const { set } = useHistory();

	const uri: FetchUrl = "/api/redirects";
	const Request = useApiHandler<ApiResponse<RedirectsResponse>>(uri);

	const count = ref<number>(0);
	const redirects = ref<RedirectData[]>([]);
	const error = ref<ErrorResponse | null>(null);
	const loading = ref<boolean>(true);

	const refresh = async (params?: { filter?: string; page?: number; search?: string }) => {
		const route = useRoute();
		loading.value = true;

		await new Promise((resolve) => setTimeout(resolve, 300));

		const query = {
			search: params?.search || route.query.search || undefined,
		} as { search: string };

		const { data, error: Error } = await Request.Get({
			query: { ...query },
		});

		if (!Error && data) {
			loading.value = false;
			redirects.value = data.data?.redirects ?? [];
			count.value = redirects.value.length;
		} else {
			loading.value = false;
			error.value = Error;
			addToast({
				message: "Er is een fout opgetreden bij het verversen van de verwijzingen.",
				type: "error",
			});
		}
	};

	const initialPayload = async () => {
		loading.value = true;

		const route = useRoute();
		const activePage = route.path === "/verwijzingen";

		const params = {
			search: activePage ? route.query.search || undefined : undefined,
		} as { filter: string; page: number; search: string };

		set("/verwijzingen", [params]);

		const { data, error: Error } = await useFetch<ApiResponse<RedirectsResponse>>(uri, {
			query: { ...params },
		});

		if (!Error.value && data.value) {
			loading.value = false;
			redirects.value = data.value.data?.redirects ?? [];
			count.value = redirects.value.length;
		} else {
			loading.value = false;
			error.value = Error.value as unknown as ErrorResponse;
			addToast({
				message: "Er is een fout opgetreden bij het ophalen van verwijzingen.",
				type: "error",
			});
		}
	};

	const updateRedirectsInList = (data: { isActive: boolean; code: string }) => {
		redirects.value = redirects.value.map((redirect) => (redirect.code === data.code ? { ...redirect, is_active: data.isActive } : redirect));
	};

	const upload = () => {
		const onComplete = async () => {
			close();
			await refresh();
		};

		const onCancel = () => close();

		create({
			name: "Verwijzing aanmaken",
			description: "Weet je zeker dat je deze verwijzing wilt aanmaken?",
			component: "createRedirect",
			props: {
				onCancel,
				onComplete,
				request: {
					url: `/api/redirects`,
					method: "POST",
				},
				message: {
					success: "Verwijzing succesvol aangemaakt.",
				},
			},
		});
	};

	const patch = async (redirect: RedirectData) => {
		const code = redirect.code;

		const isActive = !redirect.is_active;

		updateRedirectsInList({
			isActive,
			code,
		});

		const { error } = await Request.Patch({
			extends: `/${redirect.code}`,
			body: { published: !redirect.is_active },
		});

		if (error) {
			updateRedirectsInList({
				isActive: redirect.is_active,
				code,
			});

			return addToast({
				message: "Er is een fout opgetreden tijdens het bijwerken van de verwijzing.",
				type: "error",
				duration: 5000,
			});
		}

		addToast({
			message: `De verwijzing is nu ${!redirect.is_active ? "actief" : "inactief"}.`,
			type: "info",
		});
	};

	const remove = async (redirect: RedirectData) => {
		const onComplete = async () => {
			close();
			await refresh();
		};

		const onCancel = () => close();

		create({
			name: `${redirect.name}`,
			description: "Weet je zeker dat je deze verwijzing wilt verwijderen? Dit kan niet ongedaan worden gemaakt.",
			component: "Confirm",
			props: {
				onCancel,
				onComplete,
				request: {
					url: `/api/redirects/${redirect.code}`,
					method: "DELETE",
					secure: false,
				},
				message: {
					success: "Verwijzing succesvol verwijderd.",
					confirm: "Ja, verwijder de verwijzing",
					cancel: "Nee, behoud de verwijzing",
				},
			},
		});
	};

	const download = (redirect: RedirectData, url: string) => {
		const qr = useQrcode(url, { toBase64: true });

		const link = document.createElement("a");

		link.href = qr.value;
		link.setAttribute("download", `${redirect.name?.trim() || redirect.code}.svg`);

		document.body.appendChild(link);
		link.click();
		link.remove();
	};

	return {
		count,
		redirects,
		error,
		loading,
		create: upload,
		refresh,
		initialPayload,
		remove,
		patch,
		download,
	};
});
