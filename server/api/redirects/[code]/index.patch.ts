export default defineSupabaseEventHandler(async (event, { server }) => {
	const { code } = getRouterParams(event);
	if (!code) return useReturnResponse(event, notFoundError);

	const { data, error } = await server.from("redirects").select("*").eq("code", code).single();
	if (error) return useReturnResponse(event, internalServerError);

	const { error: insertError } = await server
		.from("redirects")
		.update({
			is_active: !data.is_active,
		})
		.eq("code", data.code);

	if (insertError) return useReturnResponse(event, internalServerError);

	return useReturnResponse(event, {
		status: {
			code: 200,
			message: !data.is_active ? "Verwijzing succesvol geactiveerd." : "Verwijzing succesvol gedeactiveerd.",
			success: true,
		},
	});
});
