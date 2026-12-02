export default defineSupabaseEventHandler(async (event, { server }) => {
	const search = String((getQuery(event).search as string) ?? "").trim();
	let query;

	if (search) query = server.from("redirects").select("*").ilike("name", `%${search}%`).order("updated_at", { ascending: false });
	else query = server.from("redirects").select("*").order("updated_at", { ascending: false });

	const { data: redirects, error: redirectsError } = await query;
	if (redirectsError) return useReturnResponse(event, internalServerError);

	const { data: visits, error: visitsError } = await server.from("redirect_visits").select("*").order("visited_at", { ascending: false });
	if (visitsError) return useReturnResponse(event, internalServerError);

	const visitsByRedirect = new Map<string, typeof visits>();

	for (const visit of visits) {
		const redirectVisits = visitsByRedirect.get(visit.redirect_id) ?? [];
		redirectVisits.push(visit);
		visitsByRedirect.set(visit.redirect_id, redirectVisits);
	}

	return useReturnResponse(event, {
		status: {
			code: 200,
			success: true,
			message: "Verwijzing succesvol opgehaald",
		},
		data: {
			redirects: redirects.map((redirect) => {
				const redirectVisits = visitsByRedirect.get(redirect.id) ?? [];

				return {
					...redirect,
					visits_count: redirectVisits.length || 0,
				};
			}),
		},
	});
});
