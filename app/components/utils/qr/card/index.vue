<template>
	<div class="flex-shrink-0">
		<div class="flex items-center justify-center w-16 h-16 rounded-lg">
			<Qrcode :value="redirectUrl" />
		</div>
	</div>

	<div class="flex items-start justify-between w-full gap-3">
		<div class="flex-1 overflow-hidden">
			<p class="text-sm font-medium text-gray-900 truncate max-w-40 md:max-w-60" :title="redirect.name || redirect.code">
				{{ redirect.name || redirect.code }}
			</p>

			<div class="flex items-center gap-1 mt-1 text-xs text-gray-500">
				<span>{{ redirect.visits_count }} {{ redirect.visits_count === 1 ? "bezoek" : "bezoeken" }}</span>
				<span aria-hidden>•</span>
				<span>{{ redirect.is_active ? "Actief" : "Inactief" }}</span>
			</div>
			<div class="mt-1 text-xs text-gray-500 capitalize">
				<NuxtTime locale="nl" weekday="long" year="numeric" month="short" day="2-digit" hour="2-digit" minute="2-digit" :datetime="redirect.updated_at" />
			</div>
		</div>

		<div class="flex flex-shrink-0 select-none gap-x-1">
			<button
				@click="store.download(redirect, redirectUrl)"
				class="flex items-center justify-center transition-colors w-6 h-6 bg-gray-100 rounded-lg group-hover:bg-gray-200 hover:text-white hover:!bg-blue-700 focus:!bg-transparent focus:!text-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-300"
				title="QR-code downloaden"
				aria-label="QR-code downloaden">
				<icon name="akar-icons:download" class="w-[0.85rem] h-[0.85rem]" aria-hidden="true" />
			</button>

			<button
				:aria-label="redirect.is_active ? 'Verwijzing deactiveren' : 'Verwijzing activeren'"
				@click="store.patch(redirect)"
				class="flex items-center justify-center w-6 h-6 transition-colors bg-gray-100 rounded-lg group-hover:bg-gray-200 hover:text-white hover:!bg-teal-600 focus:!bg-transparent focus:!text-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-300"
				:title="redirect.is_active ? 'Verwijzing deactiveren' : 'Verwijzing activeren'">
				<icon :name="redirect.is_active ? 'akar-icons:toggle-on' : 'akar-icons:toggle-off'" class="w-[0.85rem] h-[0.85rem]" aria-hidden="true" />
			</button>

			<button
				aria-label="Verwijzing verwijderen"
				@click="store.remove(redirect)"
				class="flex items-center justify-center w-6 h-6 transition-colors bg-gray-100 rounded-lg group-hover:bg-gray-200 hover:text-white hover:!bg-red-700 focus:!bg-transparent focus:!text-red-700 focus:outline-none focus:ring-2 focus:ring-red-300"
				title="Verwijzing verwijderen">
				<icon name="akar-icons:trash-can" class="w-[0.85rem] h-[0.85rem]" aria-hidden="true" />
			</button>
		</div>
	</div>
</template>

<script setup lang="ts">
	const store = useRedirects();

	const { redirect } = defineProps({
		redirect: {
			type: Object as () => RedirectData,
			required: true,
		},
	});

	const requestUrl = useRequestURL();
	const redirectUrl = computed(() => new URL(`/redirect/${encodeURIComponent(redirect.code)}`, requestUrl.origin).toString());
</script>
