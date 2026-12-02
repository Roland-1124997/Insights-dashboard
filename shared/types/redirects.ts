export type RedirectData = {
	id: string;
	code: string;
	destination: string;
	is_active: boolean;
	created_at: string;
	updated_at: string;
	name: string;
	visits_count: number;
};

export type RedirectsResponse = {
	redirects: RedirectData[];
};
