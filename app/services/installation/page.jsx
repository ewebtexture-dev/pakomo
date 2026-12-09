'use client';
import SafeImage from '@/components/shared/SafeImage';


/* cms:2910 */
import {useCmsCollection,useCmsBlock,cmsArray,cmsRender} from '@/components/cms/ContentProvider';
import React from 'react';
import { useQuote } from '@/lib/QuoteContext';
import PageHeader from '@/components/shared/PageHeader';
import { Button } from '@/components/ui/button';

import { ArrowRight } from 'lucide-react';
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
                    <div className="space-y-6 rounded-2xl border border-border overflow-hidden bg-card p-4 sm:p-6">

                        {(service.detail_image?.src||service.detail_image)&&<div className="relative w-full overflow-hidden rounded-xl">
                            <SafeImage
                                src={service.detail_image?.src||service.detail_image}
                                alt={service.detail_image_alt||cms.alt_6||"Setup"}
                                className="w-full h-auto object-contain"
                            />
                        </div>}

                        <div className="w-full">
                            <h3 className="text-2xl font-bold text-foreground">
                                {cmsRender(service.detail_title??cms.text_7??"Installation and Setup Services")}</h3>
                            <div className="cms-rich service-rich text-sm text-muted-foreground mt-3 leading-relaxed">
                                {cmsRender(service.body??cms.text_8??"Ensure seamless integration of your instruments with our installation services: ")}<br />

                                {cmsRender(service.body_continued??cms.text_9??"Professional installation and setup by our qualified technicians. Initial testing and verification to ensure optimal performance. Training on operational procedures for smooth handover.")}</div>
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
