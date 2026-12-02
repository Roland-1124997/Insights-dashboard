export default defineSupabaseEventHandler(async (event, { server }) => {
	const { code } = getRouterParams(event);
	if (!code) return useReturnResponse(event, notFoundError);

	const { error } = await server.from("redirects").delete().eq("code", code);
	if (error) return useReturnResponse(event, internalServerError);

	return useReturnResponse(event, {
		status: {
			success: true,
			code: 200,
			message: "Verwijzing verwijderd",
		},
	});
});
