export default defineSupabaseEventHandler(async (event, { server }) => {
	const request = await readBody(event);
	const { error: zodError } = await schema.redirects.rules.safeParseAsync(request);

	if (zodError)
		return useReturnResponse(event, {
			...badRequestError,
			error: {
				type: "fields",
				details: zodError.issues,
			},
		});

	const { error } = await server.from("redirects").insert({
		name: request.name,
		destination: request.destination,
	});

	if (error) return useReturnResponse(event, internalServerError);

	return useReturnResponse(event, {
		status: {
			code: 200,
			success: true,
			message: "Verwijzing succesvol aangemaakt.",
		},
	});
});
