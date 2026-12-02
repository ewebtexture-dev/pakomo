'use client';
import SafeImage from '@/components/shared/SafeImage';


/* cms:2910 */
import {useCmsCollection,useCmsBlock,cmsArray,cmsRender} from '@/components/cms/ContentProvider';
import React from 'react';
import { useQuote } from '@/lib/QuoteContext';
import PageHeader from '@/components/shared/PageHeader';
import { Button } from '@/components/ui/button';

import { ArrowRight } from 'lucide-react';
import Setup from '@assets/Services/Setup.jpg'
import services_1 from '@assets/Unsplash/services-1.jpg';


export default function ServicesPage() {
  const cms=useCmsBlock("service-installation","detail");
 const service=useCmsCollection("service").find(s=>s._slug==="installation")||{};
  

    const { openQuote } = useQuote();

    return (
        <>
            <PageHeader
                title={cms.title_1??"Our Services / Installation and Setup Services"}
                subtitle={cms.subtitle_2??"End-to-end support services to ensure your testing instruments perform at their best."}
                breadcrumbs={cmsArray([{ label: 'Services' }],cms.list_3)}
                image={cms.image_4??(services_1?.src)}
            />

            <section className="py-12 sm:py-20">
                <div className="max-w-7xl mx-auto px-4 sm:px-6">
                    <div className="flex flex-col md:flex-row md:justify-evenly items-center gap-6 rounded-2xl border border-border overflow-hidden bg-card p-4">

                        <div className="relative w-full md:w-[45%] h-[320px] overflow-hidden rounded-xl">
                            <SafeImage
                                src={service.detail_image?.src||service.detail_image||(cms.image_5??(Setup?.src))}
                                alt={service.detail_image_alt||cms.alt_6||"Setup"}
                                className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                        </div>

                        <div className="w-full md:w-[45%]">
                            <h3 className="text-2xl font-bold text-foreground">
                                {cmsRender(service.detail_title??cms.text_7??"Installation and Setup Services")}</h3>
                            <p className="text-sm text-muted-foreground mt-3 leading-relaxed">
                                {cmsRender(service.body??cms.text_8??"Ensure seamless integration of your instruments with our installation services: ")}<br />

                                {cmsRender(service.body_continued??cms.text_9??"Professional installation and setup by our qualified technicians. Initial testing and verification to ensure optimal performance. Training on operational procedures for smooth handover.")}</p>
                        </div>

                    </div>

                    <div className="mt-12 text-center">
                        <Button onClick={cms.button_link_1?()=>window.location.assign(cms.button_link_1):openQuote} className="bg-primary text-primary-foreground h-11 px-8 text-sm font-semibold gap-2">
                            {cmsRender(cms.text_10??"Get Service Quote ")}<ArrowRight className="w-4 h-4" />
                        </Button>
                    </div>
                </div>
            </section>
        </>
    );
}
