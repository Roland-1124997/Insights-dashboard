<template>
	<div>
		<FormBase :appendToBody="props.request.appendToBody" :schema="schema.redirects" :request v-slot="{ loading }">
			<UtilsInput name="name" label="Naam" placeholder="De naam van de verwijzing" required />

			<UtilsInput iconName="akar-icons:link-chain" name="destination" type="url" label="Verwijzing" placeholder="De eindbesteming" required />

			<button
				type="submit"
				:disabled="loading"
				class="relative inline-flex items-center justify-center w-full gap-2 px-4 py-3 text-white transition bg-blue-600 hover:bg-blue-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600 disabled:cursor-not-allowed disabled:opacity-60">
				<span v-if="!loading" class="inline-flex items-center gap-2">
					<Icon name="akar-icons:circle-chevron-right-fill" />
					Aanmaken
				</span>
				<span v-else class="inline-flex items-center gap-2">
					<Icon name="akar-icons:arrow-cycle" class="animate-spin" />
					Bezig met aanmaken...
				</span>
			</button>
		</FormBase>
	</div>
</template>

<script lang="ts" setup>
	const { props } = defineProps<{
		props: Record<string, any>;
	}>();

	const request: requestOptions = {
		url: props.request.url,
		method: props.request.method,
		successMessage: props.message.success,

		onsuccess: async (data: ApiResponse<unknown>) => {
			await props.onComplete(data);
		},

		onfailure: async (error, actions) => {
			const details = error.details as Record<string, string>;

			actions.setErrors(details);

			await new Promise((resolve) => setTimeout(resolve, 3000));
			actions.resetForm();
		},
	};
</script>
