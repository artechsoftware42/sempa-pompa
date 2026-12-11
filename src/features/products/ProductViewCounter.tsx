"use client";
import {useEffect,useRef,useState} from "react";
export function ProductViewCounter({productId,initialViews,template="{number}"}:{productId:string;initialViews:number;template?:string}){
 const [views,setViews]=useState(initialViews),event=useRef("");
 useEffect(()=>{let live=true;if(!event.current)event.current=crypto.randomUUID();const eventId=event.current;async function record(){for(let attempt=0;attempt<2;attempt++){try{const response=await fetch("/api/products/views",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({productId,eventId}),keepalive:true});if(response.ok){const result=await response.json();if(live)setViews(result.views);return;}if(response.status<500)return;}catch{}}}void record();return()=>{live=false;};},[productId]);
 return <span data-product-view-count={views}>{template.replaceAll("{number}",views.toLocaleString())}</span>;
}
