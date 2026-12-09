'use client';
import SafeImage from '@/components/shared/SafeImage';


/* cms:2910 */
import {useCmsBlock,cmsArray,cmsRender} from '@/components/cms/ContentProvider';
import React from 'react';
import { useQuote } from '@/lib/QuoteContext';
import PageHeader from '@/components/shared/PageHeader';
import { Button } from '@/components/ui/button';

import { ArrowRight } from 'lucide-react';
import services_1 from '@assets/Unsplash/services-1.jpg';


export default function ServicesPage({service}) {
  const cms=useCmsBlock("service-template","detail");

  

    const { openQuote } = useQuote();

    return (
        <>
            <PageHeader
                title={service.header_title||("Our Services / "+service.title)}
                subtitle={service.header_description||"End-to-end support services to ensure your testing instruments perform at their best."}
                breadcrumbs={cmsArray([{ label: 'Services' }],cms.list_3)}
                image={cms.image_4??(services_1?.src)}
            />

            <section className="py-12 sm:py-20">
                <div className="max-w-7xl mx-auto px-4 sm:px-6">
                    <div className="space-y-6 rounded-2xl border border-border overflow-hidden bg-card p-4 sm:p-6">

                        {(service.detail_image?.src||service.detail_image)&&<div className="relative w-full overflow-hidden rounded-xl">
                            <SafeImage
                                src={service.detail_image?.src||service.detail_image}
                                alt={service.detail_image_alt||service.title||"Service content image"}
                                className="w-full h-auto object-contain"
                            />
                        </div>}

                        <div className="w-full">
                            <h3 className="text-2xl font-bold text-foreground">
                                {cmsRender(service.detail_title??cms.text_7??"Calibration Services")}</h3>
                            <div className="cms-rich service-rich text-sm text-muted-foreground mt-3 leading-relaxed">
                                {cmsRender(service.body??cms.text_8??"Regular calibration ensures your instruments perform at peak accuracy. We provide: Precise calibration services as per ISO and NABL standards. Comprehensive calibration certificates for regulatory compliance. On-site and in-house calibration options for your convenience.")}</div>
                        </div>

                    </div>

                    <div className="mt-12 text-center">
                        <Button onClick={openQuote} className="bg-primary text-primary-foreground h-11 px-8 text-sm font-semibold gap-2">
                            {cmsRender(service.cta_label||"Get Service Quote ")}<ArrowRight className="w-4 h-4" />
                        </Button>
                    </div>
                </div>
            </section>
        </>
    );
}
