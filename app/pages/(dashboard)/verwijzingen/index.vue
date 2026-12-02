<template>
	<div class="pb-[5.5rem] md:pb-0">
		<UtilsQrCardSkeleton v-if="store.loading" />

		<div v-else-if="store.redirects.length > 0" class="space-y-3">
			<ClientOnly>
				<UtilsDisplayCount :text="['Verwijzing', 'Verwijzingen']" :count="Number(store.count)" />

				<div class="grid gap-3 md:grid-cols-2">
					<div
						v-for="(redirect, index) in store.redirects"
						:key="index"
						class="z-10 flex items-center w-full gap-3 p-3 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 group hover:border-gray-300">
						<UtilsQrCard :redirect />
					</div>
				</div>

				<template #fallback>
					<UtilsQrCardSkeleton />
				</template>
			</ClientOnly>
		</div>
		<UtilsDisplayError label="verwijzingen" IconName="akar-icons:link-chain" v-else />
	</div>
</template>

<script setup lang="ts">
	useSeoMeta({
		title: "Insights - verwijzingen",
		description: "Maak en beheer QR-codes voor je links.",
		ogTitle: "Insights - verwijzingen",
		ogDescription: "Maak en beheer QR-codes voor je links.",
		ogUrl: "/doorsturen",
		ogImage: "/icons/icon_512-blue.png",
		twitterTitle: "Insights - verwijzingen",
		twitterDescription: "Maak en beheer QR-codes voor je links.",
		twitterImage: "/icons/icon_512-blue.png",
		twitterCard: "app",
	});

	useHead({
		htmlAttrs: {
			lang: "nl",
		},
		link: [
			{
				rel: "icon",
				type: "image/png",
				href: "/icons/icon_512-blue.png",
			},
		],
	});

	const store = useRedirects();
</script>
