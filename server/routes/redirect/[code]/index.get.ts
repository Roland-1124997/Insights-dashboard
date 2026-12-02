export default defineEventHandler(async (event) => {
	const server = serverSupabaseServiceRole(event);

	const { code } = getRouterParams(event);
	if (!code) return useReturnResponse(event, badRequestError);

	const { data: redirect, error: redirectError } = await server.from("redirects").select("*").eq("code", code).single();
	if (redirectError || !redirect) return useReturnResponse(event, notFoundError);
	if (!redirect.is_active) return useReturnResponse(event, ResourceGoneError);

	const { error: insertError } = await server.from("redirect_visits").insert({
		redirect_id: redirect.id,
	});

	if (insertError) return useReturnResponse(event, internalServerError);

	return await sendRedirect(event, redirect.destination);
});
