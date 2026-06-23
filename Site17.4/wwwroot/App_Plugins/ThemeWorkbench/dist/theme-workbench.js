import{css as u,nothing as l,html as o,LitElement as S}from"@umbraco-cms/backoffice/external/lit";import{UmbLitElement as pe}from"@umbraco-cms/backoffice/lit-element";import"@umbraco-cms/backoffice/external/uui";import{UmbModalToken as Ze,UMB_MODAL_MANAGER_CONTEXT as me}from"@umbraco-cms/backoffice/modal";import{UMB_AUTH_CONTEXT as et}from"@umbraco-cms/backoffice/auth";const ve={color:{label:"Color",pathPrefix:"color"},fontWeight:{label:"Font Weight",pathPrefix:"font-weight"},fontFamily:{label:"Font Family",pathPrefix:"font-family"},number:{label:"Number",pathPrefix:"number"},duration:{label:"Duration",pathPrefix:"duration"},dimension:{label:"Dimension",pathPrefix:"dimension"},shadow:{label:"Shadow",pathPrefix:"shadow"},border:{label:"Border",pathPrefix:"border"},typography:{label:"Typography",pathPrefix:"typography"}};function ge(t){return t.trim().toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/-+/g,"-").replace(/^-|-$/g,"")}function W(t,e="color"){const i=ge(t);return i?`${fe(e)}.${i}`:""}function tt(t){const e=t.indexOf(".");return e>=0?t.slice(e+1):t}function te(t){return ve[t].label}function fe(t){return ve[t].pathPrefix}function it(t){return t.length<2?"Alias must be at least 2 characters.":/^[a-z]/.test(t)?/^[a-z0-9-]+$/.test(t)?/--/.test(t)?"Alias cannot contain repeated hyphens.":/[a-z0-9]$/.test(t)?"":"Alias must end with a letter or number.":"Alias can only use lowercase letters, numbers and hyphens.":"Alias must start with a letter."}function rt(t,e="color"){const i=ge(t),r=i?`${fe(e)}.${i}`:"";return t.trim()?{alias:i,path:r,errorMessage:it(i)}:{alias:i,path:r,errorMessage:"Name is required."}}const be=u`
  .field {
    display: grid;
    gap: 0.5rem;
  }

  .validation {
    color: var(--uui-color-danger-standalone, #b42318);
    font-size: 0.85rem;
    margin: 0;
  }

  .hint {
    color: var(--uui-color-text-alt, #5f6876);
    font-size: 0.85rem;
    margin: 0;
  }
`;function d(t){return o`
    <uui-form-layout-item>
      <div class="field">
        <uui-label id=${t.labelId??l} for=${t.forId}>${t.label}${t.required?" *":""}</uui-label>
        ${t.content}
        ${t.error?o`<p id=${`${t.forId}-error`} class="validation">${t.error}</p>`:l}
        ${t.helpText?o`<p class="hint">${t.helpText}</p>`:l}
      </div>
    </uui-form-layout-item>
  `}const ye=u`
  .label-input {
    width: 100%;
  }
`;function we(t){return d({label:"Name",forId:"primitive-label",required:!0,error:t.error,content:o`
      <uui-input
        class="label-input"
        id="primitive-label"
        .value=${t.value}
        aria-required="true"
        aria-invalid=${t.error?"true":"false"}
        aria-describedby="primitive-label-error"
        @input=${t.onInput}
        @focusout=${t.onBlur}>
        <uui-input-lock
          slot="append"
          name="alias"
          .label=${t.label}
          placeholder=${t.label}
          .value=${t.alias}
          auto-width
          locked
          readonly>
        </uui-input-lock>
      </uui-input>
    `})}function ot(t){return t?o`<uui-alert color="danger">${t}</uui-alert>`:l}const ke=u`
  :host {
    display: block;
    min-height: 0;
  }

  :host {
    --theme-workbench-dialog-offset: var(--umb-header-offset, 0px);
  }

  .overlay {
    position: fixed;
    inset: 0;
    z-index: 20;
    display: flex;
    justify-content: flex-end;
    align-items: stretch;
    background: rgba(23, 32, 51, 0.38);
  }

  .frame {
    display: flex;
    flex: 0 1 auto;
    height: calc(100dvh - var(--theme-workbench-dialog-offset));
    max-height: calc(100dvh - var(--theme-workbench-dialog-offset));
    min-height: 0;
  }

  .panel {
    display: flex;
    flex-direction: column;
    width: min(540px, calc(100vw - 32px));
    height: 100%;
    max-height: 100%;
    min-height: 0;
    background: #fff;
    border-left: 1px solid #d8dbe1;
  }

  .panel--embedded {
    width: 100%;
    border-left: 0;
  }

  #header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    height: var(--umb-header-layout-height);
    background-color: var(--uui-color-surface);
    border-bottom: 1px solid var(--uui-color-border);
    box-sizing: border-box;
    z-index: 1;
  }

  #headline {
    display: block;
    margin: 0 var(--uui-size-layout-1);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    min-width: 0;
  }

  #main {
    display: block;
    flex: 1 1 0%;
    min-height: 0;
    overflow-y: auto;
    padding: 0;
    box-sizing: border-box;
  }

  :host([main-no-padding]) #main {
    padding: 0;
  }

  umb-footer-layout {
    flex: 0 0 auto;
    background: #fff;
    border-top: 1px solid #d8dbe1;
    padding-bottom: env(safe-area-inset-bottom, 0px);
  }

  umb-body-layout,
  uui-box {
    display: block;
    min-height: 0;
  }

  uui-box {
    width: 100%;
  }
`;function $e(t){return o`
    <div
      class="overlay"
      @click=${t.onClose}
      @keydown=${e=>{e.key==="Escape"&&(e.preventDefault(),t.onClose())}}>
      <div class="frame" @click=${e=>e.stopPropagation()}>
        ${H(t)}
      </div>
    </div>
  `}function H(t,e=!1){return o`
    <div class=${e?"panel panel--embedded":"panel"}>
      <div id="header">
        <h3 id="headline">${t.title}</h3>
      </div>
      <div id="main" class="token-dialog-main">
        <umb-body-layout>
          <uui-box>
            ${ot(t.errorMessage)}
            ${t.body}
          </uui-box>
        </umb-body-layout>
      </div>
      <umb-footer-layout>
        <uui-button
          slot="actions"
          label="Cancel"
          type="button"
          look="default"
          color="default"
          ?disabled=${t.isSaving}
          @click=${t.onClose}>
          Cancel
        </uui-button>
        <uui-button
          slot="actions"
          .label=${t.isSaving?"Saving...":"Save"}
          type="button"
          look="primary"
          color="positive"
          ?disabled=${t.isSaving}
          @click=${t.onSave}>
          ${t.isSaving?"Saving...":"Save"}
        </uui-button>
      </umb-footer-layout>
    </div>
  `}const G=u`
  :host {
    --theme-workbench-preview-size: 42px;
    --theme-workbench-preview-inner-size: 25px;
    --theme-workbench-preview-expanded-size: 25px;
    --theme-workbench-preview-sample-size: 2rem;
    --theme-workbench-preview-radius: 5px;
    --theme-workbench-preview-border-color: #d8d7d9;
    --theme-workbench-preview-surface-border-color: #d8dbe1;
    --theme-workbench-preview-foreground: #172033;
    --theme-workbench-preview-muted: #5f6876;
  }

  .primitive-preview {
    width: var(--theme-workbench-preview-size);
    height: var(--theme-workbench-preview-size);
    display: inline-flex;
    flex: 0 0 var(--theme-workbench-preview-size);
    align-items: center;
    justify-content: center;
    overflow: visible;
  }

  .primitive-preview--large {
    --theme-workbench-preview-size: 72px;
    --theme-workbench-preview-inner-size: 56px;
    --theme-workbench-preview-expanded-size: 56px;
  }

  .primitive-preview--compact {
    --theme-workbench-preview-size: 36px;
    --theme-workbench-preview-inner-size: 22px;
    --theme-workbench-preview-expanded-size: 22px;
    --theme-workbench-preview-sample-size: 1.5rem;
  }

  .primitive-preview__swatch,
  .primitive-preview__tile {
    box-sizing: border-box;
    flex: 0 0 auto;
  }

  .primitive-preview__swatch {
    width: var(--theme-workbench-preview-inner-size);
    height: var(--theme-workbench-preview-inner-size);
    border-radius: var(--theme-workbench-preview-radius);
    border: 1px solid var(--swatch, var(--theme-workbench-preview-border-color));
    background: var(--swatch, transparent);
  }

  .primitive-preview__sample {
    display: inline-block;
    color: var(--theme-workbench-preview-foreground);
    font-size: var(--theme-workbench-preview-sample-size);
    line-height: 1;
    text-align: center;
  }

  .primitive-preview__number {
    display: inline-block;
    color: var(--theme-workbench-preview-foreground);
    font-size: 1.5rem;
    line-height: 1;
    text-align: center;
    font-weight: 400;
  }

  .primitive-preview--large .primitive-preview__number {
    font-size: 1.75rem;
  }

  .primitive-preview__tile {
    width: var(--theme-workbench-preview-tile-size, var(--theme-workbench-preview-expanded-size));
    height: var(--theme-workbench-preview-tile-size, var(--theme-workbench-preview-expanded-size));
    border-radius: var(--theme-workbench-preview-radius);
    background: #ffffff;
  }

  .primitive-preview__tile--fill {
    width: 100%;
    height: 100%;
  }

  .primitive-preview__shadow-tile {
    border: 1px solid var(--theme-workbench-preview-surface-border-color);
  }

  .primitive-preview__typography-sample {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: var(--theme-workbench-preview-inner-size);
    height: var(--theme-workbench-preview-inner-size);
    color: var(--theme-workbench-preview-foreground);
    font-size: 0.8rem;
    line-height: 1;
    overflow: hidden;
    text-align: center;
  }

  .primitive-preview--typography {
    --theme-workbench-preview-inner-size: 20px;
  }

  .primitive-preview--large.primitive-preview--typography {
    --theme-workbench-preview-inner-size: 56px;
  }

  .primitive-preview--large .primitive-preview__typography-sample {
    font-size: 1.4rem;
  }

  .primitive-preview--dimension {
    --dimension-preview-width: var(--theme-workbench-preview-expanded-size);
    color: var(--theme-workbench-preview-foreground);
  }

  .primitive-preview--dimension-full {
    width: 100%;
    flex: 1 1 auto;
    justify-content: flex-start;
  }

  .primitive-preview--dimension-hidden .dimension-preview__line {
    visibility: hidden;
  }

  .primitive-preview--dimension-small .dimension-preview__line::before,
  .primitive-preview--dimension-small .dimension-preview__line::after {
    display: none;
  }

  .dimension-preview__line {
    position: relative;
    display: block;
    width: min(var(--dimension-preview-width), 100%);
    max-width: 100%;
    height: 2px;
    flex: 0 0 auto;
    background: currentColor;
  }

  .dimension-preview__line::before,
  .dimension-preview__line::after {
    content: "";
    position: absolute;
    top: 50%;
    width: 8px;
    height: 8px;
    box-sizing: border-box;
    border-top: 2px solid currentColor;
    border-left: 2px solid currentColor;
  }

  .dimension-preview__line::before {
    left: 0;
    transform: translateY(-50%) rotate(-45deg);
  }

  .dimension-preview__line::after {
    right: 0;
    transform: translateY(-50%) rotate(135deg);
  }
`;function y(t,e={}){const i=nt(e),r=e.style??l;return e.tagName==="div"?o`
      <div class=${i} style=${r} aria-hidden="true">
        ${t}
      </div>
    `:o`
    <span class=${i} style=${r} aria-hidden="true">
      ${t}
    </span>
  `}function nt(t){const e=["primitive-preview"];return t.size==="large"&&e.push("primitive-preview--large"),t.size==="compact"&&e.push("primitive-preview--compact"),t.className&&e.push(t.className),e.join(" ")}function z(t,e={}){return y(o`<span class="primitive-preview__swatch" style=${`--swatch:${t}`}></span>`,{size:e.size})}function V(t,e,i={}){const r=e?.trim()||at(t);return y(o`
      <span
        class=${i.fill?"primitive-preview__tile primitive-preview__tile--fill primitive-preview__border-tile":"primitive-preview__tile primitive-preview__border-tile"}
        style=${r?`border:${r};`:""}></span>
    `)}function at(t){return t?`${Number(t.width.value.trim())}${t.width.unit} ${t.style} ${st(t.color)}`.trim():""}function st(t){const e=t.trim(),i=e.match(/^\{([^}]+)\}$/);return i?`var(--${i[1].replaceAll(".","-")})`:e}function N(t={}){const e=lt(t.value,t.unit),i=e>0,r=i&&e<10;return t.layout==="full"?y(o`<span class="dimension-preview__line"></span>`,{tagName:"div",className:["primitive-preview--dimension","primitive-preview--dimension-full",r?"primitive-preview--dimension-small":"",i?"":"primitive-preview--dimension-hidden"].filter(Boolean).join(" "),style:`--dimension-preview-width:${e}px;`}):y(o`<span class="primitive-preview__sample" style="--theme-workbench-preview-sample-size:1.1rem">↔</span>`,{size:t.size,className:"",style:void 0})}function lt(t,e){const i=t?.trim()??"";if(!i)return 0;const r=Number(i);return!Number.isFinite(r)||r<=0?0:Math.min(180,r*(e==="rem"?16:1))}function O(t,e={}){const i=dt(t);return y(o`<span class="primitive-preview__sample" style=${`font-weight:${i}`}>${e.sampleText??"Aa"}</span>`,{size:e.size,className:"primitive-preview--font-weight"})}function dt(t){const e=Number.parseInt(t,10);return Number.isInteger(e)&&e>=1&&e<=1e3?String(e):"400"}function A(t,e={}){return e.size,y(o`<span>𝑥</span>`)}const Se=["px","rem"],ut=u`
  .shadow-stack {
    display: grid;
    gap: var(--uui-size-space-4);
  }

  .shadow-split {
    display: grid;
    grid-template-columns: repeat(2, max-content);
    gap: var(--uui-size-space-4);
    align-items: start;
  }

  .shadow-label {
    color: #5f6876;
    font-size: 0.85rem;
    font-weight: 600;
  }

  .shadow-row {
    display: inline-grid;
    grid-template-columns: max-content max-content;
    gap: var(--uui-size-space-4);
    align-items: center;
  }

  .shadow-field {
    display: grid;
    gap: var(--uui-size-space-2);
  }

  .shadow-input {
    width: 100%;
    max-width: 60px;
  }

  .shadow-color-row {
    position: relative;
  }

  .shadow-color-input {
    width: 100%;
  }

  @media (max-width: 767px) {
    .shadow-split {
      grid-template-columns: minmax(0, 1fr);
    }
  }

  .sr-only {
    position: absolute;
    top: 32px;
    left: 1px;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
  }

  .shadow-picker-label {
    min-width: 0;
    display: inline-flex;
  }
`;function ct(t){return d({label:"Value",forId:"primitive-value",required:!0,error:t.error,content:o`
      <div class="shadow-stack">
        <div class="shadow-split">
          ${P("offsetX","Offset X",t.value.offsetX,t)}
          ${P("offsetY","Offset Y",t.value.offsetY,t)}
        </div>

        <div class="shadow-split">
          ${P("blur","Blur",t.value.blur,t)}
          ${P("spread","Spread",t.value.spread,t)}
        </div>

        <div class="shadow-field">
            <span class="shadow-label">Color</span>
          <div class="shadow-color-row">
            <input
              id="primitive-shadow-picker"
              class="sr-only"
              type="color"
              .value=${gt(t.value.color)}
              aria-label="Shadow colour picker"
              @input=${t.onColorPickerInput}
              @focusout=${t.onBlur} />
            <uui-input
              id="primitive-shadow-color"
              class="shadow-color-input"
              .value=${t.value.color}
              aria-invalid=${t.error?"true":"false"}
              aria-describedby="primitive-value-error"
              @click=${e=>ie(e)}
              @focus=${e=>ie(e)}
              @input=${t.onColorInput}
              @focusout=${t.onBlur}>
            </uui-input>
          </div>
        </div>
      </div>
    `})}function xe(t){if(!t)return"Offset X must be a valid number.";const e=I(t.offsetX.value,!0,"Offset X must be a valid number.");if(e)return e;const i=I(t.offsetY.value,!0,"Offset Y must be a valid number.");if(i)return i;const r=I(t.blur.value,!1,"Blur must be zero or greater.");if(r)return r;const n=I(t.spread.value,!0,"Spread must be a valid number.");if(n)return n;if(![t.offsetX.unit,t.offsetY.unit,t.blur.unit,t.spread.unit].every(mt))return"Shadow unit must be px or rem.";const a=t.color.trim();return!a||!/^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(a)?"Shadow colour is required.":""}function ht(t){return xe(t)===""}function pt(t){return t?[T(t.offsetX),T(t.offsetY),T(t.blur),T(t.spread),t.color.trim()].filter(Boolean).join(" "):""}function I(t,e,i){const r=t.trim();if(!r)return i;const n=Number(r);return!Number.isFinite(n)||!e&&n<0?i:""}function mt(t){return Se.includes(t)}function T(t){const e=Number(t.value.trim());return Number.isFinite(e)?e===0?"0":`${vt(t.value)}${t.unit}`:""}function vt(t){const e=Number(t.trim());return Number.isFinite(e)?String(e):t.trim()}function gt(t){return/^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(t.trim())?t.trim():"#000000"}function P(t,e,i,r){return o`
    <div class="shadow-field">
      <span class="shadow-label">${e}</span>
      <div class="shadow-row">
        <uui-input
          id=${t==="offsetX"?"primitive-value":`primitive-shadow-${t}`}
          class="shadow-input"
          type="number"
          step="any"
          .value=${i.value}
          aria-invalid=${r.error?"true":"false"}
          aria-describedby="primitive-value-error"
          @input=${n=>r.onNumberInput(t,n)}
          @focusout=${r.onBlur}>
        </uui-input>
        <uui-select
          label=${`${e} unit`}
          .options=${Se.map(n=>({name:n,value:n,selected:n===i.unit}))}
          @change=${n=>r.onUnitChange(t,n)}>
        </uui-select>
      </div>
    </div>
  `}function ie(t){const e=t.currentTarget?.getRootNode();(e instanceof ShadowRoot?e.querySelector("#primitive-shadow-picker"):null)?.click()}function L(t,e={}){const i=pt(t);return y(o`
      <span class="primitive-preview__tile primitive-preview__shadow-tile" style=${i?`box-shadow:${i};`:""}></span>
    `,{size:e.size})}function E(t="color"){return{type:t,label:"",path:"",originalPath:"",value:g(t),unit:Fe(t),shadow:t==="shadow"?F():void 0,border:t==="border"?b():void 0,typography:t==="typography"?$():void 0,description:""}}function g(t){switch(t){case"dimension":case"duration":case"number":case"fontFamily":case"shadow":case"border":case"typography":return"";case"fontWeight":return"400";default:return""}}function Fe(t){return t==="duration"?"ms":t==="dimension"?"px":""}function F(){return{offsetX:{value:"0",unit:"px"},offsetY:{value:"4",unit:"px"},blur:{value:"12",unit:"px"},spread:{value:"0",unit:"px"},color:"#00000033"}}function b(){return{width:{value:"1",unit:"px"},style:"solid",color:"#d0d5dd"}}function $(){return{fontFamily:"Arial, sans-serif",fontSize:{value:"1",unit:"rem"},fontStyle:"normal",fontWeight:"400",letterSpacing:{value:"0",unit:"px"},lineHeight:"1.5",textTransform:"none"}}const ft=u`
  .value-inputs {
    position: relative;
  }

  .picker {
    position: absolute;
    bottom: 0;
    left: 1px;
    width: 1px;
    height: 1px;
    margin: -1px;
    padding: 0;
    border: 0;
    overflow: hidden;
    clip: rect(0 0 0 0);
    clip-path: inset(100%);
    white-space: nowrap;
  }

  .value-text {
    flex: 1;
    min-width: 0;
  }

  .value-icon {
    color: #5f6876;
    margin-left: 9px;
  }
`;function bt(t){return d({label:"Value",forId:"primitive-value",required:!0,error:t.error,content:o`
      <div class="value-inputs">
        <input
          id="primitive-picker"
          class="picker"
          type="color"
          .value=${wt(t.value)}
          aria-label="Color"
          @input=${t.onPickerInput} />
        <uui-input
          id="primitive-value"
          class="value-text"
          .value=${t.value}
          aria-required="true"
          aria-invalid=${t.error?"true":"false"}
          aria-describedby="primitive-value-error"
          @click=${t.onValueClick}
          @input=${t.onInput}
          @focusout=${t.onBlur}>
          <uui-icon slot="prepend" class="value-icon" name="icon-palette" aria-hidden="true"></uui-icon>
        </uui-input>
      </div>
    `})}function yt(t){const e=t.trim();return e?K(e)?"":"Enter a valid hex colour, for example #0055ff.":"Value cannot be empty."}function K(t){return/^#(?:[0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(t.trim())}function wt(t){return K(t)?kt(t.trim()):"#000000"}function kt(t){if(t.length===4){const[,e,i,r]=t;return`#${e}${e}${i}${i}${r}${r}`.toLowerCase()}return t.slice(0,7).toLowerCase()}const Ce=[{name:"100 Thin",value:"100",label:"Thin"},{name:"200 Extra Light",value:"200",label:"Extra Light"},{name:"300 Light",value:"300",label:"Light"},{name:"400 Regular",value:"400",label:"Regular"},{name:"500 Medium",value:"500",label:"Medium"},{name:"600 Semi Bold",value:"600",label:"Semi Bold"},{name:"700 Bold",value:"700",label:"Bold"},{name:"800 Extra Bold",value:"800",label:"Extra Bold"},{name:"900 Black",value:"900",label:"Black"}],$t=u`
  .value-inputs {
    display: flex;
    gap: var(--uui-size-space-4);
    align-items: center;
  }

  .value-inputs--single {
    display: block;
  }

  .value-text {
    flex: 1;
    min-width: 0;
  }
`;function St(t){const e=[...Ce.map(i=>({...i,selected:i.value===t.selectedPreset})),{name:"Custom",value:"__custom__",selected:t.selectedPreset==="__custom__"}];return d({label:"Value",forId:"primitive-value",required:!0,error:t.error,content:o`
      <div class=${t.selectedPreset==="__custom__"?"value-inputs":"value-inputs value-inputs--single"}>
        <uui-select
          id="primitive-font-weight-preset"
          label="Font weight preset"
          .options=${e}
          @change=${t.onPresetChange}>
        </uui-select>
        ${t.selectedPreset==="__custom__"?o`
              <uui-input
                id="primitive-value"
                class="value-text"
                type="number"
                min="1"
                max="1000"
                step="1"
                inputmode="numeric"
                pattern="[0-9]*"
                placeholder="A number between 1 - 1000"
                .value=${t.value}
                aria-required="true"
                aria-invalid=${t.error?"true":"false"}
                aria-describedby="primitive-value-error"
                @beforeinput=${t.onBeforeInput}
                @paste=${t.onPaste}
                @input=${t.onInput}
                @focusout=${t.onBlur}>
              </uui-input>
            `:o``}
      </div>
    `})}function xt(t){const e=t.trim();if(!e)return"Please enter a font weight by entering a number between 1 and 1000.";if(!/^\d+$/.test(e))return"Font weight must be a number.";const i=Number.parseInt(e,10);return i>=1&&i<=1e3?"":"Font weight must be between 1 and 1000."}function Ft(t){if(!/^\d+$/.test(t))return!1;const e=Number.parseInt(t,10);return e>=1&&e<=1e3}function D(t){return Ce.some(e=>e.value===t.trim())?t.trim():"__custom__"}const Ct=u`
  .font-family-stack {
    display: grid;
    gap: var(--uui-size-space-4);
  }
`;function Et(t){return d({label:"Value",forId:"primitive-value",required:!0,error:t.error,content:o`
      <div class="font-family-stack">
        <uui-input
          id="primitive-value"
          placeholder="Inter, Arial, sans-serif"
          .value=${t.value}
          aria-required="true"
          aria-invalid=${t.error?"true":"false"}
          aria-describedby="primitive-value-error"
          @input=${t.onInput}
          @focusout=${t.onBlur}>
        </uui-input>
      </div>
    `})}function Ee(t){const e=t.trim();return e?e.length<2?"Font family must be at least 2 characters.":Ie(e)?"":"Font family contains unsupported characters.":"Please enter a font family."}function It(t){return Ee(t)===""}function X(t){const e=t.trim();return Ie(e)?`font-family: ${e};`:""}function Ie(t){return!t||/[<>{};]/.test(t)?!1:!/script/i.test(t)}const Tt=/(px|rem|em|%|vh|vw|ms|s)\s*$/i,Pt=/^-?(?:\d+\.?\d*|\.\d+)$/,Dt=u`
  .number-inputs {
    display: block;
  }

  .number-value {
    width: 100%;
  }
`;function Mt(t){return d({label:"Value",forId:"primitive-value",required:!0,error:t.error,content:o`
      <div class="number-inputs">
        <uui-input
          id="primitive-value"
          class="number-value"
          type="number"
          step="any"
          placeholder="Enter a number"
          .value=${t.value}
          aria-required="true"
          aria-invalid=${t.error?"true":"false"}
          aria-describedby="primitive-value-error"
          @beforeinput=${t.onBeforeInput}
          @paste=${t.onPaste}
          @input=${t.onInput}
          @focusout=${t.onBlur}>
        </uui-input>
      </div>
    `})}function _t(t){const e=t.trim();return e?Y(e)?"Number primitives cannot contain CSS units.":Te(e)?"":"Value must be a valid number.":"Please enter a number."}function Te(t){const e=t.trim();if(!e||Y(e)||!Pt.test(e))return!1;const i=Number(e);return Number.isFinite(i)}function Rt(t){const e=t.trim();return!e||!Y(e)&&/^-?(?:\d*\.?\d*)$/.test(e)}function Y(t){return Tt.test(t)}const Pe=["ms","s"],Bt=u`
  .duration-inputs {
    display: flex;
    align-items: center;
    gap: var(--uui-size-space-4);
  }

  .duration-value {
    flex: 1 1 auto;
    min-width: 0;
    max-width: 160px;
  }

  .duration-unit {
    flex: 0 0 5rem;
  }
`;function zt(t){return d({label:"Value",forId:"primitive-value",required:!0,error:t.error,content:o`
      <div class="duration-inputs">
        <uui-input
          id="primitive-value"
          class="duration-value"
          type="number"
          step="any"
          min="0"
          placeholder="Enter number"
          .value=${t.value}
          aria-required="true"
          aria-invalid=${t.error?"true":"false"}
          aria-describedby="primitive-value-error"
          @beforeinput=${t.onBeforeInput}
          @paste=${t.onPaste}
          @input=${t.onInput}
          @focusout=${t.onBlur}>
        </uui-input>
        <uui-select
          id="primitive-duration-unit"
          class="duration-unit"
          label="Duration unit"
          .options=${Pe.map(e=>({name:e,value:e,selected:e===t.unit}))}
          @change=${t.onUnitChange}>
        </uui-select>
      </div>
    `})}function De(t,e){const i=t.trim();if(!i)return"Please enter a duration value.";if(!At(i))return"Duration must be a valid number.";const r=Number(i);return Number.isFinite(r)?r<0?"Duration cannot be negative.":Nt(e)?"":"Duration unit must be ms or s.":"Duration must be a valid number."}function Vt(t,e){return De(t,e)===""}function Nt(t){return Pe.includes(t)}function Ot(t){const e=t.trim();return!e||/^(?:\d*\.?\d*)$/.test(e)}function At(t){return/^(?:\d+\.?\d*|\.\d+)$/.test(t)}const Me=["px","rem"],Lt=u`
  .dimension-inputs {
    display: flex;
    align-items: center;
    gap: var(--uui-size-space-4);
  }

  .dimension-value {
    flex: 1 1 auto;
    min-width: 0;
    max-width: 160px;
  }

  .dimension-unit {
    flex: 0 0 5rem;
  }
`;function Wt(t){return d({label:"Value",forId:"primitive-value",required:!0,error:t.error,content:o`
      <div class="dimension-inputs">
        <uui-input
          id="primitive-value"
          class="dimension-value"
          type="number"
          step="any"
          .value=${t.value}
          aria-required="true"
          aria-invalid=${t.error?"true":"false"}
          aria-describedby="primitive-value-error"
          @beforeinput=${t.onBeforeInput}
          @paste=${t.onPaste}
          @input=${t.onInput}
          @focusout=${t.onBlur}>
        </uui-input>
        <uui-select
          id="primitive-dimension-unit"
          class="dimension-unit"
          label="Dimension unit"
          .options=${Me.map(e=>({name:e,value:e,selected:e===t.unit}))}
          @change=${t.onUnitChange}>
        </uui-select>
      </div>
    `})}function _e(t,e){const i=t.trim();if(!i)return"Please enter a dimension value.";if(!Jt(i))return"Dimension must be a valid number.";const r=Number(i);return Number.isFinite(r)?r!==0&&!e.trim()?"Non-zero dimensions require a unit.":Ut(e)?"":"Dimension unit must be px or rem.":"Dimension must be a valid number."}function jt(t,e){return _e(t,e)===""}function Ut(t){return Me.includes(t)}function qt(t){const e=t.trim();return!e||/^(?:\d*\.?\d*)$/.test(e)}function Jt(t){return/^(?:\d+\.?\d*|\.\d+)$/.test(t)}const Re=["px","rem"],Be=["solid","dashed","dotted","double","none"],Ht=u`
  .border-stack {
    display: grid;
    gap: var(--uui-size-space-4);
  }

  .border-grid {
    display: grid;
    grid-template-columns: max-content max-content minmax(11rem, 1fr);
    gap: var(--uui-size-space-4);
    align-items: start;
  }

  .border-field {
    display: grid;
    gap: var(--uui-size-space-2);
    min-width: 0;
    position: relative;
  }

  .border-width-row {
    display: inline-grid;
    grid-template-columns: max-content max-content;
    gap: var(--uui-size-space-4);
    align-items: center;
  }

  .border-label {
    color: #5f6876;
    font-size: 0.85rem;
    font-weight: 600;
  }

  .border-width-input {
    width: 100%;
    max-width: 60px;
  }

  .border-style-input,
  .border-color-input {
    width: 100%;
  }

  @media (max-width: 767px) {
    .border-grid {
      grid-template-columns: minmax(0, 1fr);
    }
  }

  .sr-only {
    position: absolute;
    top: 58px;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
  }
`;function Gt(t){return d({label:"Value",forId:"primitive-value",required:!0,error:t.error,content:o`
      <div class="border-stack">
        <div class="border-grid">
          <div class="border-field">
            <span class="border-label">Width</span>
            <div class="border-width-row">
              <uui-input
                id="primitive-value"
                class="border-width-input"
                type="number"
                step="any"
                .value=${t.value.width.value}
                aria-invalid=${t.error?"true":"false"}
                aria-describedby="primitive-value-error"
                @input=${t.onWidthInput}
                @focusout=${t.onBlur}>
              </uui-input>
              <uui-select
                label="Border width unit"
                .options=${Re.map(e=>({name:e,value:e,selected:e===t.value.width.unit}))}
                @change=${t.onWidthUnitChange}>
              </uui-select>
            </div>
          </div>

          <div class="border-field">
            <span class="border-label">Style</span>
            <uui-select
              class="border-style-input"
              label="Border style"
              .options=${Be.map(e=>({name:e,value:e,selected:e===t.value.style}))}
              @change=${t.onStyleChange}>
            </uui-select>
          </div>

          <div class="border-field">
            <span class="border-label">Color</span>
            <input
              id="primitive-border-picker"
              class="sr-only"
              type="color"
              .value=${Yt(t.value.color)}
              aria-label="Border colour picker"
              @input=${t.onColorInput}
              @focusout=${t.onBlur} />
            <uui-input
              id="primitive-border-color"
              class="border-color-input"
              .value=${t.value.color}
              aria-invalid=${t.error?"true":"false"}
              aria-describedby="primitive-value-error"
              @click=${t.onColorValueClick}
              @focus=${t.onColorValueClick}
              @input=${t.onColorInput}
              @focusout=${t.onBlur}>
            </uui-input>
          </div>
        </div>
      </div>
    `})}function ze(t){if(!t)return"Border width must be a valid positive number.";const e=t.width.value.trim();if(!e)return"Border width must be a valid positive number.";const i=Number(e);if(!Number.isFinite(i)||i<=0)return"Border width must be a valid positive number.";if(!Re.includes(t.width.unit))return"Border width unit must be px or rem.";if(!Be.includes(t.style))return"Border style is invalid.";const r=t.color.trim();return r?Xt(r)?"":"Border colour must be a hex value or token reference.":"Border colour is required."}function Kt(t){return ze(t)===""}function Xt(t){return/^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(t)||/^\{[^}]+\}$/.test(t)}function Yt(t){return/^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(t.trim())?t.trim():"#000000"}const B=["px","rem"],Qt=["normal","italic"],Ve=["none","uppercase","lowercase","capitalize"],Zt=u`
  .typography-stack {
    display: grid;
    gap: var(--uui-size-space-4);
  }

  .typography-row {
    display: grid;
    grid-template-columns: minmax(6rem, auto) minmax(0, 1fr) 5rem;
    gap: var(--uui-size-space-4);
    align-items: center;
  }

  .typography-row--wide {
    grid-template-columns: minmax(6rem, auto) minmax(0, 1fr);
  }

  .typography-label {
    color: #5f6876;
    font-size: 0.85rem;
    font-weight: 600;
  }

  @media (max-width: 640px) {
    .typography-row,
    .typography-row--wide {
      grid-template-columns: minmax(0, 1fr);
    }
  }
`;function ei(t){return d({label:"Value",forId:"primitive-value",required:!0,error:t.error,content:o`
      <div class="typography-stack">
        <div class="typography-row typography-row--wide">
          <span class="typography-label">Font Family</span>
          <uui-input
            id="primitive-value"
            placeholder="Inter, Arial, sans-serif"
            .value=${t.value.fontFamily}
            aria-invalid=${t.error?"true":"false"}
            aria-describedby="primitive-value-error"
            @input=${t.onFontFamilyInput}
            @focusout=${t.onBlur}>
          </uui-input>
        </div>

        <div class="typography-row typography-row--wide">
          <span class="typography-label">Font Weight</span>
          <uui-input
            id="primitive-typography-font-weight"
            type="number"
            step="100"
            .value=${t.value.fontWeight}
            aria-invalid=${t.error?"true":"false"}
            aria-describedby="primitive-value-error"
            @input=${t.onFontWeightInput}
            @focusout=${t.onBlur}>
          </uui-input>
        </div>

        <div class="typography-row">
          <span class="typography-label">Font Size</span>
          <uui-input
            id="primitive-typography-font-size"
            type="number"
            step="0.1"
            .value=${t.value.fontSize.value}
            aria-invalid=${t.error?"true":"false"}
            aria-describedby="primitive-value-error"
            @input=${t.onFontSizeInput}
            @focusout=${t.onBlur}>
          </uui-input>
          <uui-select
            label="Font size unit"
            .options=${B.map(e=>({name:e,value:e,selected:e===t.value.fontSize.unit}))}
            @change=${t.onFontSizeUnitChange}>
          </uui-select>
        </div>

        <div class="typography-row typography-row--wide">
          <span class="typography-label">Line Height</span>
          <uui-input
            id="primitive-typography-line-height"
            type="number"
            step="0.1"
            .value=${t.value.lineHeight}
            aria-invalid=${t.error?"true":"false"}
            aria-describedby="primitive-value-error"
            @input=${t.onLineHeightInput}
            @focusout=${t.onBlur}>
          </uui-input>
        </div>

        <div class="typography-row">
          <span class="typography-label">Letter Spacing</span>
          <uui-input
            id="primitive-typography-letter-spacing"
            type="number"
            step="0.1"
            .value=${t.value.letterSpacing.value}
            aria-invalid=${t.error?"true":"false"}
            aria-describedby="primitive-value-error"
            @input=${t.onLetterSpacingInput}
            @focusout=${t.onBlur}>
          </uui-input>
          <uui-select
            label="Letter spacing unit"
            .options=${B.map(e=>({name:e,value:e,selected:e===t.value.letterSpacing.unit}))}
            @change=${t.onLetterSpacingUnitChange}>
          </uui-select>
        </div>

        <div class="typography-row typography-row--wide">
          <span class="typography-label">Text Transform</span>
          <uui-select
            label="Text transform"
            .options=${Ve.map(e=>({name:e,value:e,selected:e===t.value.textTransform}))}
            @change=${t.onTextTransformChange}>
          </uui-select>
        </div>
      </div>
    `})}function Ne(t){if(!t||!t.fontFamily.trim())return"Font family is required.";const e=Number(t.fontSize.value.trim());if(!Number.isFinite(e)||e<=0)return"Font size must be a valid positive number.";if(!B.includes(t.fontSize.unit))return"Font size unit must be px or rem.";if(!Qt.includes(t.fontStyle))return"Font style is invalid.";if(!U(t.fontWeight)){const n=Number.parseInt(t.fontWeight.trim(),10);if(!Number.isInteger(n)||n<1||n>1e3)return"Font weight must be a number between 1 and 1000 or a token reference."}const i=Number(t.letterSpacing.value.trim());if(!Number.isFinite(i))return"Letter spacing must be a valid number.";if(!B.includes(t.letterSpacing.unit))return"Letter spacing unit must be px or rem.";const r=Number(t.lineHeight.trim());return!Number.isFinite(r)||r<=0?"Line height must be a valid unitless number.":Ve.includes(t.textTransform)?"":"Text transform is invalid."}function ti(t){return Ne(t)===""}function Q(t,e){if(!t)return"";if(e?.trim())return`font:${e.trim()}; letter-spacing:${Number(t.letterSpacing.value)}${t.letterSpacing.unit}; text-transform:${t.textTransform};`;const i=U(t.fontFamily)?"":ii(t.fontFamily),r=U(t.fontWeight)?"":t.fontWeight.trim();return[i?`font-family:${i};`:"",`font-size:${Number(t.fontSize.value)}${t.fontSize.unit};`,`font-style:${t.fontStyle};`,r?`font-weight:${r};`:"",`letter-spacing:${Number(t.letterSpacing.value)}${t.letterSpacing.unit};`,`line-height:${t.lineHeight.trim()};`,`text-transform:${t.textTransform};`].join(" ")}function ii(t){return t.split(",").map(e=>e.trim()).filter(Boolean).join(", ")}function U(t){return/^\{[^}]+\}$/.test(t.trim())}class ri extends S{static{this.properties={heading:{type:String},model:{attribute:!1},emptyMessage:{type:String},autofocusSection:{type:Boolean},interactive:{type:Boolean}}}static{this.styles=u`
    :host {
      display: block;
    }

    .section {
      display: grid;
      gap: 1rem;
      padding-top: 1rem;
      border-top: 1px solid var(--uui-color-border, #eceef2);
      outline: none;
    }

    .section-header {
      display: grid;
      gap: 0.35rem;
    }

    .section-title {
      display: block;
      color: var(--theme-workbench-text-color, #1b264f);
    }

    .section-copy {
      margin: 0;
      color: var(--uui-color-text-alt, #5f6876);
      line-height: 1.5;
    }

    .relationship-list {
      list-style: none;
      margin: 0;
      padding: 0;
      display: grid;
      gap: 0.45rem;
    }

    .relationship-item {
      display: flex;
      align-items: center;
      gap: 6px;
    }

    .relationship-label,
    .relationship-button {
      color: #172033;
      font-weight: 600;
      line-height: 1.4;
      overflow-wrap: anywhere;
    }

    .relationship-button {
      --uui-button-padding-left-factor: 0;
      --uui-button-padding-right-factor: 0;
      --uui-button-height: auto;
      --uui-button-font-weight: 600;
      --uui-button-color: var(--theme-workbench-text-color, #1b264f);
      --uui-button-color-hover: var(--theme-workbench-text-color, #1b264f);
      --uui-button-background-color: transparent;
      --uui-button-background-color-hover: transparent;
      --uui-button-background-color-focus: transparent;
      --uui-button-border-color: transparent;
      --uui-button-border-color-hover: transparent;
    }

    .relationship-arrow {
      color: var(--uui-color-text-alt, #5f6876);
      flex: 0 0 auto;
    }
  `}constructor(){super(),this.heading="Relationships",this.model=void 0,this.emptyMessage="No other tokens",this.autofocusSection=!1,this.interactive=!1}updated(e){this.autofocusSection&&e.has("autofocusSection")&&this.updateComplete.then(()=>this.focusSection())}render(){const e=this.model?.totalCount??0;return o`
      <section class="section" aria-label=${this.heading} tabindex="-1">
        <div class="section-header">
          <uui-label class="section-title">
            ${e===0?this.heading:e===1?`${this.heading} another token:`:`${this.heading} ${e} tokens:`}
          </uui-label>
          ${e===0?o`<p class="section-copy">${this.emptyMessage}</p>`:l}
        </div>
        ${e>0?this.renderSections(this.model):l}
      </section>
    `}renderSections(e){return o`
      <ul class="relationship-list">
        ${this.getRelationshipNodes(e.directGroups).map(i=>this.renderRelationshipItem(i))}
      </ul>
    `}renderRelationshipItem(e){return this.interactive?o`
        <li class="relationship-item">
          <span class="relationship-arrow" aria-hidden="true">&#8594;</span>
          <uui-button
            class="relationship-button"
            look="placeholder"
            compact
            aria-label=${`Open ${e.path}`}
            @click=${()=>this.openRelationship(e.path)}>${e.path}</uui-button>
        </li>
      `:o`
      <li class="relationship-item">
        <span class="relationship-arrow" aria-hidden="true">&#8594;</span>
        <div class="relationship-label">${e.path}</div>
      </li>
    `}openRelationship(e){this.dispatchEvent(new CustomEvent("open-related-token",{bubbles:!0,composed:!0,detail:{path:e}}))}focusSection(){const e=this.renderRoot.querySelector(".section");e?.scrollIntoView({block:"nearest"}),e?.focus()}getRelationshipNodes(e){return e.flatMap(i=>i.nodes)}}customElements.define("theme-token-relationships",ri);class oi extends S{static{this.properties={open:{type:Boolean,reflect:!0},title:{type:String},model:{attribute:!1},existingPaths:{attribute:!1},errorMessage:{type:String},isSaving:{type:Boolean},embedded:{type:Boolean},relationshipModel:{attribute:!1},focusRelationships:{type:Boolean},labelError:{state:!0},valueError:{state:!0},hasSubmitted:{state:!0},touchedFields:{state:!0},fontWeightPresetSelection:{state:!0},activeType:{state:!0}}}static{this.styles=[ke,be,ye,G,ft,$t,Ct,Dt,Bt,Lt,ut,Ht,Zt,u`
      .relationship-stack {
        display: grid;
        gap: 1rem;
      }

      .preview-field {
        display: flex;
        align-items: center;
        min-height: 4.5rem;
      }

      .preview-field--stack {
        display: grid;
        justify-items: start;
        width: 100%;
        min-height: 0;
      }

      .preview-copy {
        margin: 0;
        color: #172033;
        font-size: 0.95rem;
        line-height: 1.45;
        overflow-wrap: anywhere;
      }

      .preview-copy--font-family {
        font-size: 1.5rem;
        line-height: 1;
      }

      .preview-copy--typography {
        width: 100%;
        max-width: 28rem;
      }
    `]}constructor(){super(),this.open=!1,this.title="Edit Primitive",this.errorMessage="",this.isSaving=!1,this.embedded=!1,this.existingPaths=[],this.relationshipModel=void 0,this.focusRelationships=!1,this.labelError="",this.valueError="",this.hasSubmitted=!1,this.touchedFields=re(),this.model=E("color"),this.fontWeightPresetSelection=D(this.model.value),this.activeType=this.model.type}updated(e){e.has("open")&&this.open&&(this.labelError="",this.valueError="",this.hasSubmitted=!1,this.touchedFields=re(),this.activeType=this.model.type,this.fontWeightPresetSelection=this.activeType==="fontWeight"?D(this.model.value):"__custom__")}onLabelInput(e){if(e.composedPath().some(n=>n instanceof HTMLElement&&n.tagName==="UUI-INPUT-LOCK"))return;const i=e.currentTarget,r={...this.model,label:i.value};r.path=W(r.label,r.type),this.model=r,this.updateFieldValidation("label")}onTypeChange(e){if(this.isEditMode)return;const i=mi(e),r=this.getRenderedTypeValue(),n=i||r;if(!n)return;const a={...this.model,type:n,path:W(this.model.label,n),value:ai(n,this.model),unit:si(n,this.model),shadow:li(n,this.model),border:di(n,this.model),typography:ui(n,this.model)};this.model=a,this.activeType=n,this.fontWeightPresetSelection=n==="fontWeight"?D(a.value):"__custom__",this.requestUpdate(),this.updateFieldValidation("label"),this.updateFieldValidation("value")}getRenderedTypeValue(){return this.renderRoot.querySelector("#primitive-type")?.value??""}onInput(e,i){const r=e.target,n=i==="value"&&this.activeType==="fontWeight"?ci(r.value):r.value,a={...this.model,[i]:n};this.model=a,i==="value"&&this.activeType==="fontWeight"&&(this.fontWeightPresetSelection=D(n)),this.updateFieldValidation(i)}onPickerInput(e){const i=e.target;this.model={...this.model,value:i.value},this.updateFieldValidation("value")}openColorPicker(){this.renderRoot.querySelector("#primitive-picker")?.click()}onFieldBlur(e){this.touchedFields={...this.touchedFields,[e]:!0},this.validateField(e)}validateField(e){if(e==="label"){const i=rt(this.model.label,this.activeType);if(i.errorMessage){this.labelError=i.errorMessage;return}if(this.pathExists(i.path)){this.labelError="A primitive with this alias already exists.";return}this.labelError=""}e==="value"&&(this.valueError=ni(this.model))}validateForm(){this.hasSubmitted=!0,this.validateField("label"),this.validateField("value");const e=this.labelError?"primitive-label":this.valueError?"primitive-value":"";return e?(this.renderRoot.querySelector(`#${e}`)?.focus(),!1):!0}close(){this.isSaving||this.dispatchEvent(new CustomEvent("close-editor"))}save(){const e={...this.model,type:this.activeType,label:this.model.label.trim(),path:W(this.model.label,this.activeType),value:this.model.value.trim(),unit:this.model.unit?.trim(),shadow:this.model.shadow?Z(this.model.shadow):void 0,border:this.model.border?Ae(this.model.border):void 0,typography:this.model.typography?Le(this.model.typography):void 0};this.model=e,this.validateForm()&&this.dispatchEvent(new CustomEvent("save-primitive",{detail:this.model}))}get isEditMode(){return!!this.model.originalPath?.trim()}get typeOptions(){return[{name:"Color",value:"color",selected:this.activeType==="color"},{name:"Font Weight",value:"fontWeight",selected:this.activeType==="fontWeight"},{name:"Font Family",value:"fontFamily",selected:this.activeType==="fontFamily"},{name:"Number",value:"number",selected:this.activeType==="number"},{name:"Duration",value:"duration",selected:this.activeType==="duration"},{name:"Dimension",value:"dimension",selected:this.activeType==="dimension"},{name:"Shadow",value:"shadow",selected:this.activeType==="shadow"},{name:"Border",value:"border",selected:this.activeType==="border"},{name:"Typography",value:"typography",selected:this.activeType==="typography"}]}get fontWeightPresetValue(){return this.model.value.trim()}onFontWeightPresetChange(e){const i=e.target.value;if(i){if(i==="__custom__"){this.fontWeightPresetSelection="__custom__",this.model={...this.model,value:""},this.updateFieldValidation("value"),queueMicrotask(()=>{this.renderRoot.querySelector("#primitive-value")?.focus()});return}this.fontWeightPresetSelection=i,this.model={...this.model,value:i},this.updateFieldValidation("value")}}onFontWeightBeforeInput(e){e.data&&(/^\d+$/.test(e.data)||e.preventDefault())}onFontWeightPaste(e){const i=e.clipboardData?.getData("text")??"";i&&!/^\d+$/.test(i.trim())&&e.preventDefault()}onNumberBeforeInput(e){e.data&&(/^[0-9.\-]+$/.test(e.data)||e.preventDefault())}onNumberPaste(e){const i=e.clipboardData?.getData("text")??"";i&&!Rt(i)&&e.preventDefault()}onDurationBeforeInput(e){e.data&&(/^[0-9.]+$/.test(e.data)||e.preventDefault())}onDurationPaste(e){const i=e.clipboardData?.getData("text")??"";i&&!Ot(i)&&e.preventDefault()}onDurationUnitChange(e){this.model={...this.model,unit:e.target.value},this.updateFieldValidation("value")}onDimensionBeforeInput(e){e.data&&(/^[0-9.]+$/.test(e.data)||e.preventDefault())}onDimensionPaste(e){const i=e.clipboardData?.getData("text")??"";i&&!qt(i)&&e.preventDefault()}onDimensionUnitChange(e){this.model={...this.model,unit:e.target.value},this.updateFieldValidation("value")}onShadowNumberInput(e,i){const r=i.target;this.model={...this.model,shadow:hi(this.model.shadow,e,r.value)},this.updateFieldValidation("value")}onShadowUnitChange(e,i){this.model={...this.model,shadow:pi(this.model.shadow,e,i.target.value)},this.updateFieldValidation("value")}onShadowColorInput(e){const i=e.target;this.model={...this.model,shadow:{...this.model.shadow??F(),color:i.value}},this.updateFieldValidation("value")}onBorderWidthInput(e){const i=e.target;this.model={...this.model,border:{...this.model.border??b(),width:{...this.model.border?.width??b().width,value:i.value}}},this.updateFieldValidation("value")}onBorderWidthUnitChange(e){this.model={...this.model,border:{...this.model.border??b(),width:{...this.model.border?.width??b().width,unit:e.target.value}}},this.updateFieldValidation("value")}onBorderStyleChange(e){this.model={...this.model,border:{...this.model.border??b(),style:e.target.value}},this.updateFieldValidation("value")}onBorderColorInput(e){const i=e.target;this.model={...this.model,border:{...this.model.border??b(),color:i.value}},this.updateFieldValidation("value")}openBorderColorPicker(e){const i=e.currentTarget?.getRootNode();(i instanceof ShadowRoot?i.querySelector("#primitive-border-picker"):null)?.click()}onTypographyInput(e,i){this.model={...this.model,typography:{...this.model.typography??$(),[e]:i}},this.updateFieldValidation("value")}renderTypeField(){return this.isEditMode&&(this.activeType==="color"||this.activeType==="typography")?o``:this.isEditMode?d({label:"Type",forId:"primitive-type",required:!0,content:o`<uui-input id="primitive-type" .value=${te(this.activeType)} disabled></uui-input>`}):d({label:"Type",forId:"primitive-type",required:!0,content:o`
        <uui-select
          id="primitive-type"
          label="Primitive type"
          .value=${this.activeType}
          .options=${this.typeOptions}
          @input=${e=>this.onTypeChange(e)}
          @change=${e=>this.onTypeChange(e)}>
        </uui-select>
      `})}renderColorValueField(){return bt({value:this.model.value,error:this.valueError,onInput:e=>this.onInput(e,"value"),onPickerInput:e=>this.onPickerInput(e),onValueClick:()=>this.openColorPicker(),onBlur:()=>this.onFieldBlur("value")})}renderFontWeightValueField(){return St({value:this.model.value,error:this.valueError,selectedPreset:this.fontWeightPresetSelection,onInput:e=>this.onInput(e,"value"),onPresetChange:e=>this.onFontWeightPresetChange(e),onBlur:()=>this.onFieldBlur("value"),onBeforeInput:e=>this.onFontWeightBeforeInput(e),onPaste:e=>this.onFontWeightPaste(e)})}renderFontFamilyValueField(){return Et({value:this.model.value,error:this.valueError,onInput:e=>this.onInput(e,"value"),onBlur:()=>this.onFieldBlur("value")})}renderNumberValueField(){return Mt({value:this.model.value,error:this.valueError,onInput:e=>this.onInput(e,"value"),onBlur:()=>this.onFieldBlur("value"),onBeforeInput:e=>this.onNumberBeforeInput(e),onPaste:e=>this.onNumberPaste(e)})}renderDurationValueField(){return zt({value:this.model.value,unit:this.model.unit??"ms",error:this.valueError,onInput:e=>this.onInput(e,"value"),onUnitChange:e=>this.onDurationUnitChange(e),onBlur:()=>this.onFieldBlur("value"),onBeforeInput:e=>this.onDurationBeforeInput(e),onPaste:e=>this.onDurationPaste(e)})}renderDimensionValueField(){return Wt({value:this.model.value,unit:this.model.unit??"px",error:this.valueError,onInput:e=>this.onInput(e,"value"),onUnitChange:e=>this.onDimensionUnitChange(e),onBlur:()=>this.onFieldBlur("value"),onBeforeInput:e=>this.onDimensionBeforeInput(e),onPaste:e=>this.onDimensionPaste(e)})}renderShadowValueField(){return ct({value:this.model.shadow??F(),error:this.valueError,onNumberInput:(e,i)=>this.onShadowNumberInput(e,i),onUnitChange:(e,i)=>this.onShadowUnitChange(e,i),onColorInput:e=>this.onShadowColorInput(e),onColorPickerInput:e=>this.onShadowColorInput(e),onBlur:()=>this.onFieldBlur("value")})}renderBorderValueField(){return Gt({value:this.model.border??b(),error:this.valueError,onWidthInput:e=>this.onBorderWidthInput(e),onWidthUnitChange:e=>this.onBorderWidthUnitChange(e),onStyleChange:e=>this.onBorderStyleChange(e),onColorInput:e=>this.onBorderColorInput(e),onColorValueClick:e=>this.openBorderColorPicker(e),onBlur:()=>this.onFieldBlur("value")})}renderTypographyValueField(){return ei({value:this.model.typography??$(),error:this.valueError,onFontFamilyInput:e=>this.onTypographyInput("fontFamily",e.target.value),onFontSizeInput:e=>this.onTypographyInput("fontSize",{...this.model.typography?.fontSize??$().fontSize,value:e.target.value}),onFontSizeUnitChange:e=>this.onTypographyInput("fontSize",{...this.model.typography?.fontSize??$().fontSize,unit:e.target.value}),onFontWeightInput:e=>this.onTypographyInput("fontWeight",e.target.value),onLetterSpacingInput:e=>this.onTypographyInput("letterSpacing",{...this.model.typography?.letterSpacing??$().letterSpacing,value:e.target.value}),onLetterSpacingUnitChange:e=>this.onTypographyInput("letterSpacing",{...this.model.typography?.letterSpacing??$().letterSpacing,unit:e.target.value}),onLineHeightInput:e=>this.onTypographyInput("lineHeight",e.target.value),onTextTransformChange:e=>this.onTypographyInput("textTransform",e.target.value),onBlur:()=>this.onFieldBlur("value")})}renderRelationshipSummary(){return o`
      <div class="relationship-stack">
        <theme-token-relationships
          heading="Used by"
          .model=${this.relationshipModel}
          .interactive=${!0}
          .autofocusSection=${this.focusRelationships}
          emptyMessage="No other tokens">
        </theme-token-relationships>
      </div>
    `}renderColorPreviewField(){return d({label:"Preview",forId:"primitive-preview",content:o`
        <div id="primitive-preview" class="preview-field">
          ${z(this.model.value,{size:"large"})}
        </div>
      `})}renderFontWeightPreviewField(){return d({label:"Preview",forId:"primitive-preview",content:o`
        <div id="primitive-preview" class="preview-field preview-field--stack">
          ${O(this.model.value,{size:"large"})}
        </div>
      `})}renderFontFamilyPreviewField(){return d({label:"Preview",forId:"primitive-preview",content:o`
        <div id="primitive-preview" class="preview-field preview-field--stack">
          <p class="preview-copy preview-copy--font-family" style=${X(this.model.value)}>
            A Quick brown fox jumps over the lazy dog
          </p>
        </div>
      `})}renderNumberPreviewField(){return d({label:"Preview",forId:"primitive-preview",content:o`
        <div id="primitive-preview" class="preview-field">
          ${A(this.model.value,{size:"large"})}
        </div>
      `})}renderShadowPreviewField(){return d({label:"Preview",forId:"primitive-preview",content:o`
        <div id="primitive-preview" class="preview-field">
          ${L(this.model.shadow??F(),{size:"large"})}
        </div>
      `})}renderDimensionPreviewField(){return d({label:"Preview",forId:"primitive-preview",content:o`
        <div id="primitive-preview" class="preview-field preview-field--stack">
          ${N({layout:"full",value:this.model.value,unit:this.model.unit??"px"})}
        </div>
      `})}renderBorderPreviewField(){return d({label:"Preview",forId:"primitive-preview",content:o`
        <div id="primitive-preview" class="preview-field">
          ${V(this.model.border??b(),void 0,{fill:!0})}
        </div>
      `})}renderTypographyPreviewField(){return d({label:"Preview",forId:"primitive-preview",content:o`
        <div id="primitive-preview" class="preview-field preview-field--stack">
          <p class="preview-copy preview-copy--typography" style=${Q(this.model.typography)}>
            Lorem ipsum dolor sit amet, consectetur adipiscing elit. Duis laoreet iaculis sodales.
          </p>
        </div>
      `})}getDialogTitle(){return`${this.isEditMode?"Edit Primitive":"Add Primitive"} ${te(this.activeType)}`}renderValueField(){return this.activeType==="fontWeight"?this.renderFontWeightValueField():this.activeType==="fontFamily"?this.renderFontFamilyValueField():this.activeType==="number"?this.renderNumberValueField():this.activeType==="duration"?this.renderDurationValueField():this.activeType==="dimension"?this.renderDimensionValueField():this.activeType==="shadow"?this.renderShadowValueField():this.activeType==="border"?this.renderBorderValueField():this.activeType==="typography"?this.renderTypographyValueField():this.renderColorValueField()}renderPreviewField(){return this.activeType==="color"?this.renderColorPreviewField():this.activeType==="fontFamily"?this.renderFontFamilyPreviewField():this.activeType==="fontWeight"?this.renderFontWeightPreviewField():this.activeType==="shadow"?this.renderShadowPreviewField():this.activeType==="dimension"?this.renderDimensionPreviewField():this.activeType==="border"?this.renderBorderPreviewField():this.activeType==="typography"?this.renderTypographyPreviewField():o``}render(){if(!this.open)return o``;const e={title:this.getDialogTitle(),errorMessage:this.errorMessage,isSaving:this.isSaving,onClose:()=>this.close(),onSave:()=>this.save(),body:o`
        ${this.renderTypeField()}
        ${we({label:"Alias",value:this.model.label,alias:tt(this.model.path),error:this.labelError,onInput:i=>this.onLabelInput(i),onBlur:()=>this.onFieldBlur("label")})}
        ${this.renderValueField()}
        ${this.renderPreviewField()}
        ${this.isEditMode?this.renderRelationshipSummary():o``}
      `};return this.embedded?H(e,!0):$e(e)}pathExists(e){if(!e)return!1;const i=this.model.originalPath?.trim().toLowerCase()??"";return this.existingPaths.some(r=>{const n=r.trim().toLowerCase();return n===e.toLowerCase()&&n!==i})}updateFieldValidation(e){if(!this.shouldShowFieldError(e)){this.clearFieldError(e);return}this.validateField(e)}shouldShowFieldError(e){return(e==="label"||e==="value")&&(this.hasSubmitted||this.touchedFields[e])}clearFieldError(e){e==="label"&&(this.labelError=""),e==="value"&&(this.valueError="")}getRelationshipValue(){return this.model.type==="shadow"&&this.model.shadow?`${this.model.shadow.offsetX.value}${this.model.shadow.offsetX.unit} ${this.model.shadow.offsetY.value}${this.model.shadow.offsetY.unit} ${this.model.shadow.blur.value}${this.model.shadow.blur.unit} ${this.model.shadow.spread.value}${this.model.shadow.spread.unit} ${this.model.shadow.color}`.trim():this.model.type==="border"&&this.model.border?`${this.model.border.width.value}${this.model.border.width.unit} ${this.model.border.style} ${this.model.border.color}`.trim():this.model.type==="typography"&&this.model.typography?`${this.model.typography.fontFamily} · ${this.model.typography.fontSize.value}${this.model.typography.fontSize.unit} / ${this.model.typography.lineHeight} · ${this.model.typography.fontWeight}`.trim():(this.model.type==="duration"||this.model.type==="dimension")&&this.model.unit?`${this.model.value}${this.model.unit}`:this.model.value}}customElements.define("theme-primitive-editor",oi);function ni(t){return t.type==="fontWeight"?xt(t.value):t.type==="fontFamily"?Ee(t.value):t.type==="number"?_t(t.value):t.type==="duration"?De(t.value,t.unit??""):t.type==="dimension"?_e(t.value,t.unit??""):t.type==="shadow"?xe(t.shadow):t.type==="border"?ze(t.border):t.type==="typography"?Ne(t.typography):yt(t.value)}function ai(t,e){const i=e.value.trim();return i?e.type===t?e.value:(e.type==="color"&&!K(i)||e.type==="fontWeight"&&!Ft(i)||e.type==="fontFamily"&&!It(i)||e.type==="number"&&!Te(i)||e.type==="duration"&&!Vt(i,e.unit??"")||e.type==="dimension"&&!jt(i,e.unit??"")||e.type==="shadow"&&!ht(e.shadow)||e.type==="border"&&!Kt(e.border)||e.type==="typography"&&!ti(e.typography),g(t)):g(t)}function si(t,e){return e.type===t?e.unit??"":Fe(t)}function li(t,e){if(t==="shadow")return e.type==="shadow"&&e.shadow?Z(e.shadow):F()}function di(t,e){if(t==="border")return e.type==="border"&&e.border?Ae(e.border):b()}function ui(t,e){if(t==="typography")return e.type==="typography"&&e.typography?Le(e.typography):$()}function re(){return{label:!1,value:!1}}function ci(t){return t.replace(/\D+/g,"")}function hi(t,e,i){const r=Oe(t);return e==="color"?(r.color=i,r):(r[e]={...r[e],value:i},r)}function pi(t,e,i){const r=Oe(t);return e==="color"||(r[e]={...r[e],unit:i}),r}function Z(t){return{offsetX:x(t.offsetX),offsetY:x(t.offsetY),blur:x(t.blur),spread:x(t.spread),color:t.color.trim()}}function x(t){return{value:t.value.trim(),unit:t.unit.trim()}}function Oe(t){return Z(t??F())}function Ae(t){return{width:x(t.width),style:t.style,color:t.color.trim()}}function Le(t){return{fontFamily:t.fontFamily.trim(),fontSize:x(t.fontSize),fontStyle:t.fontStyle,fontWeight:t.fontWeight.trim(),letterSpacing:x(t.letterSpacing),lineHeight:t.lineHeight.trim(),textTransform:t.textTransform}}function mi(t){const e=t.currentTarget?.value;if(e)return e;const i=t.target?.value;return i||(t.composedPath()[0]?.value??"")}class vi extends S{static{this.properties={open:{type:Boolean,reflect:!0},item:{attribute:!1},check:{attribute:!1},dependents:{attribute:!1},relationshipModel:{attribute:!1},errorMessage:{type:String},isChecking:{type:Boolean},isDeleting:{type:Boolean}}}static{this.styles=u`
    :host {
      display: contents;
    }

    dialog {
      width: min(52rem, calc(100vw - 2rem));
      max-width: 100%;
      max-height: calc(100vh - 2rem);
      padding: 0;
      border: 0;
      border-radius: 0.75rem;
      overflow: hidden;
      box-shadow: 0 1.5rem 3rem rgba(23, 32, 51, 0.24);
    }

    dialog::backdrop {
      background: rgba(23, 32, 51, 0.48);
    }

    uui-dialog-layout {
      display: block;
    }

    .body {
      display: grid;
      gap: 0.75rem;
    }

    .body--blocked {
      gap: 0.9rem;
    }

    p {
      margin: 0;
      line-height: 1.5;
    }

    .used-by {
      display: grid;
      gap: 0.6rem;
    }

    .used-by-title {
      font-size: 0.95rem;
      font-weight: 700;
      color: #172033;
    }

    .relationship-list {
      list-style: none;
      margin: 0;
      padding: 0;
      display: grid;
      gap: 0.3rem;
    }

    .relationship-item {
      color: #172033;
      line-height: 1.4;
      overflow-wrap: anywhere;
    }

    .relationship-arrow {
      color: #5f6876;
      margin-right: 0.35rem;
    }
  `}constructor(){super(),this.open=!1,this.item=void 0,this.check=void 0,this.dependents=[],this.relationshipModel=void 0,this.errorMessage="",this.isChecking=!1,this.isDeleting=!1}updated(e){if(!e.has("open"))return;const i=this.renderRoot.querySelector("dialog");if(i){if(this.open&&!i.open){i.showModal(),this.updateComplete.then(()=>this.focusCancelAction());return}!this.open&&i.open&&i.close()}}close(){this.isDeleting||this.dispatchEvent(new CustomEvent("close-delete-dialog"))}onCancel(e){e.preventDefault(),this.close()}onKeyDown(e){if(e.key!=="Enter"||this.isChecking)return;const i=e.target;if(!(i&&(i.tagName==="UUI-BUTTON"||i.closest("uui-button")))){if(e.preventDefault(),this.check?.canDelete){this.confirmDelete();return}this.close()}}confirmDelete(){this.deleteDisabled||this.dispatchEvent(new CustomEvent("confirm-delete"))}get deleteDisabled(){return this.isChecking||this.isDeleting||!this.check?.canDelete}get headline(){const e=this.item?.label??this.check?.label??this.item?.path??this.check?.tokenPath??"token";return this.check&&!this.check.canDelete?`Cannot delete "${e}"`:`Delete "${e}"?`}get hasRelationships(){return(this.relationshipModel?.totalCount??0)>0||this.dependents.length>0}renderBody(){const e=this.getRelationshipCount();return this.isChecking?o`
        <div class="body">
          <p>Checking usage.</p>
          <uui-loader-bar></uui-loader-bar>
        </div>
      `:this.check?this.check.canDelete?o`
        <div class="body">
          <p>This token will be permanently removed from the theme.</p>
        </div>
      `:this.hasRelationships?o`
        <div class="body body--blocked">
          <p>${this.getBlockedSummaryCopy(e)}</p>
          ${this.renderUsedBy()}
          <p>${this.getBlockedGuidanceCopy(e)}</p>
        </div>
      `:o`
      <div class="body">
        <p>${this.check.message??"This token cannot be deleted."}</p>
      </div>
    `:o`
        <div class="body">
          <p>Delete details are unavailable right now.</p>
        </div>
      `}render(){return this.open?o`
      <dialog @cancel=${e=>this.onCancel(e)} @keydown=${e=>this.onKeyDown(e)}>
        <uui-dialog-layout headline=${this.headline}>
          ${this.errorMessage?o`<uui-alert color="danger">${this.errorMessage}</uui-alert>`:l}
          ${this.renderBody()}
          <uui-button id="delete-dialog-cancel" slot="actions" label="Cancel" look="secondary" @click=${()=>this.close()}>
            Cancel
          </uui-button>
          ${this.check?.canDelete?o`
                <uui-button
                  slot="actions"
                  look="primary"
                  color="danger"
                  label=${this.isDeleting?"Deleting":"Delete"}
                  ?disabled=${this.deleteDisabled}
                  @click=${()=>this.confirmDelete()}>
                  ${this.isDeleting?"Deleting...":"Delete"}
                </uui-button>
              `:l}
        </uui-dialog-layout>
      </dialog>
    `:l}renderUsedBy(){const e=this.getRelationshipNodes();return e.length===0?l:o`
      <section class="used-by" aria-label="Used by">
        <ul class="relationship-list">
          ${e.map(i=>this.renderRelationshipItem(i))}
        </ul>
      </section>
    `}renderRelationshipItem(e){return o`
      <li class="relationship-item">
        <span class="relationship-arrow" aria-hidden="true">&#8594;</span> ${e.path}
      </li>
    `}getRelationshipCount(){return this.getRelationshipNodes().length}getBlockedSummaryCopy(e){return e===1?"This token is used by another token.":`This token is used by ${e} tokens:`}getBlockedGuidanceCopy(e){return e===1?"Remove or update the reference before deleting this token.":"Remove or update these references before deleting this token."}getGroupedRelationships(){const e=new Map,i=(r,n)=>{const a=e.get(r.key)??{key:r.key,label:r.label,nodes:[]};a.nodes.some(s=>s.path===n.path)||a.nodes.push(n),e.set(r.key,a)};for(const r of this.relationshipModel?.directGroups??[])for(const n of r.nodes)i(r,n);for(const r of this.relationshipModel?.indirectGroups??[])for(const n of r.nodes)i(r,n);return e.size===0&&this.dependents.length>0&&e.set("semantic",{key:"semantic",label:"Semantic tokens",nodes:this.dependents.map(r=>({path:r,label:r,category:"Semantic token"}))}),[...e.values()].map(r=>({...r,nodes:[...r.nodes].sort((n,a)=>n.path.localeCompare(a.path,void 0,{sensitivity:"base",numeric:!0}))}))}getRelationshipNodes(){return this.getGroupedRelationships().flatMap(e=>e.nodes)}focusCancelAction(){this.renderRoot.querySelector("#delete-dialog-cancel")?.focus()}}customElements.define("theme-primitive-delete-dialog",vi);class gi extends S{static{this.properties={open:{type:Boolean,reflect:!0},dependents:{attribute:!1},path:{type:String},isSaving:{type:Boolean}}}static{this.styles=u`
    :host {
      display: contents;
    }

    dialog {
      width: min(36rem, calc(100vw - 2rem));
      max-width: 100%;
      max-height: calc(100vh - 2rem);
      padding: 0;
      border: 0;
      border-radius: 0.75rem;
      overflow: hidden;
      box-shadow: 0 1.5rem 3rem rgba(23, 32, 51, 0.24);
    }

    dialog::backdrop {
      background: rgba(23, 32, 51, 0.48);
    }

    .body {
      display: grid;
      gap: 0.75rem;
    }

    p {
      margin: 0;
      line-height: 1.5;
    }

    ul {
      margin: 0;
      padding-left: 1.25rem;
      display: grid;
      gap: 0.35rem;
    }
  `}constructor(){super(),this.open=!1,this.dependents=[],this.path="",this.isSaving=!1}updated(e){if(!e.has("open"))return;const i=this.renderRoot.querySelector("dialog");if(i){if(this.open&&!i.open){i.showModal();return}!this.open&&i.open&&i.close()}}close(){this.isSaving||this.dispatchEvent(new CustomEvent("close-rename-dialog"))}render(){return this.open?o`
      <dialog @cancel=${e=>{e.preventDefault(),this.close()}}>
        <uui-dialog-layout headline="Rename primitive?">
          <div class="body">
            <p>This primitive is used by:</p>
            <ul>
              ${this.dependents.map(e=>o`<li>${e}</li>`)}
            </ul>
            <p>Renaming it will update those references to use <strong>${this.path}</strong>.</p>
          </div>
          <uui-button
            slot="actions"
            label="Cancel"
            look="secondary"
            ?disabled=${this.isSaving}
            @click=${()=>this.close()}>
            Cancel
          </uui-button>
          <uui-button
            slot="actions"
            .label=${this.isSaving?"Saving rename":"Rename and update references"}
            look="primary"
            color="positive"
            ?disabled=${this.isSaving}
            @click=${()=>this.dispatchEvent(new CustomEvent("confirm-rename"))}>
            ${this.isSaving?"Saving...":"Rename and update references"}
          </uui-button>
        </uui-dialog-layout>
      </dialog>
    `:l}}customElements.define("theme-primitive-rename-dialog",gi);function C(t){return t.split(".").map(e=>e.replace(/([A-Z])/g," $1").replace(/^\w/,i=>i.toUpperCase())).join(" ")}function fi(t){return t.replace(":root","").replace(/[{}]/g,"").trim()}function bi(t){return new Date(t).toLocaleString()}class yi extends S{static{this.properties={draftCss:{type:String}}}static{this.styles=u`
    :host {
      display: block;
    }

    .preview {
      display: grid;
      gap: 1rem;
      padding: 1.25rem;
      border: 1px solid #d8dbe1;
      border-radius: 0.75rem;
      background: var(--surface-card-background, var(--semantic-surface-card-background, #ffffff));
      color: var(--semantic-text-default, #172033);
    }

    .primary-button,
    .secondary-button,
    .input {
      font: inherit;
      border-radius: 0.5rem;
      padding: 0.75rem 1rem;
    }

    .primary-button {
      border: 0;
      background: var(--button-primary-background, var(--semantic-action-primary-background, #0055ff));
      color: var(--button-primary-text, var(--semantic-action-primary-foreground, #ffffff));
    }

    .secondary-button {
      border: 1px solid var(--button-secondary-border, var(--semantic-action-primary-background, #0055ff));
      background: transparent;
      color: var(--button-secondary-text, var(--semantic-action-primary-background, #0055ff));
    }

    .card,
    .alert {
      padding: 1rem;
      border: 1px solid #d8dbe1;
      border-radius: 0.75rem;
    }

    .alert {
      border-color: var(--alert-border, var(--semantic-action-primary-background, #0055ff));
    }
  `}constructor(){super(),this.draftCss=""}render(){return o`
      <div class="preview" style=${fi(this.draftCss)}>
        <div>
          <h2>Heading preview</h2>
          <p>
            Paragraph preview. <a href="/">Link preview</a>
          </p>
        </div>
        <div>
          <button class="primary-button" type="button">Primary button</button>
          <button class="secondary-button" type="button">Secondary button</button>
        </div>
        <div class="card">Card preview content.</div>
        <label>
          Form input
          <input class="input" type="text" value="Preview input" />
        </label>
        <div class="alert">Alert preview.</div>
      </div>
    `}}customElements.define("theme-style-preview",yi);class wi extends S{static{this.properties={json:{type:String},dtcgFileName:{type:String},dtcgStrategy:{type:String},dtcgPreview:{attribute:!1},dtcgSummary:{attribute:!1},dtcgErrorMessage:{type:String},dtcgIsPreviewLoading:{type:Boolean},dtcgIsImporting:{type:Boolean}}}static{this.styles=u`
    :host {
      display: grid;
      gap: 1rem;
    }

    .stack,
    .section,
    .summary,
    .summary-list,
    .issue-list {
      display: grid;
      gap: 0.75rem;
    }

    .heading {
      display: grid;
      gap: 0.2rem;
    }

    .heading h2,
    .heading h3,
    .summary-list p,
    .issue-list p,
    .issue-list ul,
    .token-counts,
    .validation-copy,
    .file-name,
    .label {
      margin: 0;
    }

    .heading h2,
    .heading h3 {
      font-size: 1rem;
      color: #172033;
    }

    .file-name,
    .token-counts,
    .validation-copy,
    .label,
    .summary-list p,
    .issue-list p {
      color: #435066;
      font-size: 0.9rem;
    }

    .count-grid {
      display: grid;
      gap: 0.5rem;
    }

    .dropzone-browse {
      margin-top: 9px;
    }

    .count-row {
      display: flex;
      justify-content: space-between;
      gap: 1rem;
      color: #172033;
      font-size: 0.94rem;
    }

    .count-row strong {
      font-weight: 700;
    }

    .strategy-group {
      display: grid;
      gap: 0.5rem;
    }

    .radio-option {
      display: flex;
      gap: 0.65rem;
      align-items: start;
      padding: 0.75rem 0.875rem;
      border: 1px solid #d8dbe1;
      border-radius: 0.5rem;
      cursor: pointer;
      background: #fff;
    }

    .radio-option:focus-within {
      border-color: var(--uui-color-interactive-emphasis, #2152a3);
      box-shadow: 0 0 0 1px var(--uui-color-interactive-emphasis, #2152a3);
    }

    .radio-option input {
      margin: 0.18rem 0 0;
    }

    .radio-copy {
      display: grid;
      gap: 0.15rem;
      min-width: 0;
    }

    .radio-title {
      color: #172033;
      font-size: 0.94rem;
      font-weight: 600;
    }

    .actions {
      display: flex;
      gap: 0.75rem;
      flex-wrap: wrap;
    }

    .textarea-wrap {
      display: grid;
      gap: 0.75rem;
    }

    .issue-list ul {
      list-style: none;
      padding: 0;
      max-height: 12rem;
      overflow: auto;
      border: 1px solid #eceef2;
      border-radius: 0.5rem;
      background: #f9fafb;
    }

    .issue-list li {
      padding: 0.55rem 0.75rem;
      border-top: 1px solid #eceef2;
      color: #435066;
      font-size: 0.88rem;
      line-height: 1.35;
    }

    .issue-list li:first-child {
      border-top: 0;
    }
  `}constructor(){super(),this.json="{}",this.dtcgFileName="",this.dtcgStrategy="importAsIs",this.dtcgPreview=void 0,this.dtcgSummary=void 0,this.dtcgErrorMessage="",this.dtcgIsPreviewLoading=!1,this.dtcgIsImporting=!1}onInput(e){const i=e.target;this.json=i.value,this.dispatchEvent(new CustomEvent("json-change",{detail:this.json}))}async onDtcgFileChange(e){const r=e.detail?.files?.[0],n=r instanceof File?r:r&&"isFile"in r&&typeof r.file=="function"?await Fi(r):null;n&&this.dispatchEvent(new CustomEvent("dtcg-file-selected",{detail:{fileName:n.name,json:await n.text()}}))}onStrategyChange(e){const r=e.currentTarget.value;this.dispatchEvent(new CustomEvent("dtcg-strategy-change",{detail:r}))}onBrowseClick(e){e.preventDefault(),e.stopPropagation(),this.renderRoot.querySelector("#browse-dropzone")?.browse?.()}renderPreview(){return this.dtcgIsPreviewLoading?o`<uui-loader-bar></uui-loader-bar>`:this.dtcgPreview?o`
      <div class="summary">
        <div class="heading">
          <h3>Import DTCG Tokens</h3>
          <p class="token-counts">Found ${f(We(this.dtcgPreview))} tokens</p>
        </div>

        <div class="count-grid">
          <p class="label">Types</p>
          ${this.dtcgPreview.typeCounts.map(e=>o`
            <div class="count-row">
              <span>${f(e.count)} ${ki(e.type)}</span>
            </div>
          `)}
        </div>

        <div class="count-grid">
          <p class="label">References</p>
          <div class="count-row">
            <span>${f(this.dtcgPreview.detectedReferenceCount)} detected</span>
          </div>
        </div>

        <div class="count-grid">
          <p class="label">Validation</p>
          <div class="count-row">
            <span>${f(ee(this.dtcgPreview))} supported</span>
          </div>
          <div class="count-row">
            <span>${f($i(this.dtcgPreview))} unsupported</span>
          </div>
          <p class="validation-copy">Detected format appears to be: ${oe(this.dtcgPreview)}</p>
        </div>
      </div>
    `:l}renderValidation(){return!this.dtcgPreview||ne(this.dtcgPreview)?l:o`
      <uui-alert color="warning">
        <p class="validation-copy">${Si(this.dtcgPreview)}</p>
        <p class="validation-copy">Detected format appears to be: ${oe(this.dtcgPreview)}</p>
      </uui-alert>
    `}renderSummary(){return this.dtcgSummary?o`
      <uui-box>
        <div class="summary-list">
          <div class="heading">
            <h3>Import Summary</h3>
          </div>
          <p>Imported primitives: ${f(this.dtcgSummary.importedPrimitiveCount)}</p>
          <p>Imported semantics: ${f(this.dtcgSummary.importedSemanticCount)}</p>
          <p>Skipped: ${f(this.dtcgSummary.skippedCount)}</p>
          <p>Unresolved references: ${f(this.dtcgSummary.unresolvedReferenceCount)}</p>
          <p>Duplicate conflicts: ${f(this.dtcgSummary.duplicateConflictCount)}</p>
          ${j("Skipped tokens",this.dtcgSummary.skippedTokens)}
          ${j("Unresolved references",this.dtcgSummary.unresolvedReferences)}
          ${j("Conflicts",this.dtcgSummary.conflicts)}
        </div>
      </uui-box>
    `:l}render(){const e=!!this.dtcgStrategy&&!!this.dtcgPreview&&ne(this.dtcgPreview)&&!this.dtcgIsPreviewLoading&&!this.dtcgIsImporting;return o`
      <uui-box>
        <div class="stack">
          <div class="heading">
            <h2>Import DTCG Tokens</h2>
            ${this.dtcgFileName?o`<p class="file-name">${this.dtcgFileName}</p>`:l}
          </div>

          ${this.dtcgErrorMessage?o`<uui-alert color="danger">${this.dtcgErrorMessage}</uui-alert>`:l}

          ${this.renderValidation()}

          <uui-file-dropzone
            id="browse-dropzone"
            label="Choose DTCG JSON file"
            accept="application/json,.json"
            @change=${this.onDtcgFileChange}>
            Drop files here
            <uui-button
              class="dropzone-browse"
              look="primary"
              label="Browse"
              @click=${this.onBrowseClick}>
              Browse
            </uui-button>
          </uui-file-dropzone>

          ${this.renderPreview()}

          <div class="section">
            <p class="label">Import Strategy</p>
            <div class="strategy-group" role="radiogroup" aria-label="Import strategy">
              <label class="radio-option">
                <input
                  type="radio"
                  name="dtcg-import-strategy"
                  value="importAsIs"
                  ?checked=${this.dtcgStrategy==="importAsIs"}
                  @change=${this.onStrategyChange}>
                <span class="radio-copy">
                  <span class="radio-title">Import everything as-is</span>
                </span>
              </label>
              <label class="radio-option">
                <input
                  type="radio"
                  name="dtcg-import-strategy"
                  value="convertReferencesToSemantic"
                  ?checked=${this.dtcgStrategy==="convertReferencesToSemantic"}
                  @change=${this.onStrategyChange}>
                <span class="radio-copy">
                  <span class="radio-title">Convert references to Semantic Tokens</span>
                </span>
              </label>
            </div>
          </div>

          <div class="actions">
            <uui-button
              label=${this.dtcgIsImporting?"Importing...":"Import"}
              look="primary"
              color="positive"
              ?disabled=${!e}
              @click=${()=>this.dispatchEvent(new CustomEvent("import-dtcg"))}>
              ${this.dtcgIsImporting?"Importing...":"Import"}
            </uui-button>
          </div>
        </div>
      </uui-box>

      ${this.renderSummary()}

      <uui-box>
        <div class="textarea-wrap">
          <div class="actions">
            <uui-button label="Import JSON" look="secondary" @click=${()=>this.dispatchEvent(new CustomEvent("import-json"))}>
              Import JSON
            </uui-button>
            <uui-button label="Export JSON" look="secondary" @click=${()=>this.dispatchEvent(new CustomEvent("export-json"))}>
              Export JSON
            </uui-button>
          </div>
          <uui-textarea label="Token JSON" .value=${this.json} rows="20" @input=${this.onInput}></uui-textarea>
        </div>
      </uui-box>
    `}}customElements.define("token-json-import-export",wi);function f(t){return new Intl.NumberFormat("en-GB").format(t)}function ki(t){return t==="fontWeight"?"FontWeight":t.charAt(0).toUpperCase()+t.slice(1)}function j(t,e){return e.length===0?l:o`
    <div class="issue-list">
      <p>${t}</p>
      <ul>
        ${e.map(i=>o`<li><strong>${i.tokenName}</strong>: ${i.reason}</li>`)}
      </ul>
    </div>
  `}function We(t){return Number.isFinite(t.totalTokenCount)?t.totalTokenCount:t.typeCounts.reduce((e,i)=>e+i.count,0)}function ee(t){return Number.isFinite(t.supportedTokenCount)&&t.supportedTokenCount>0?t.supportedTokenCount:t.typeCounts.reduce((e,i)=>e+(xi(i.type)?i.count:0),0)}function $i(t){return Number.isFinite(t.unsupportedTokenCount)?t.unsupportedTokenCount:Math.max(0,We(t)-ee(t))}function oe(t){return t.detectedFormat?.trim()||"Unknown"}function Si(t){return t.validationMessage?.trim()||"No supported tokens were found in this file."}function ne(t){return ee(t)>0?!0:typeof t.canImport=="boolean"?t.canImport:!1}function xi(t){switch(t.trim().toLowerCase()){case"color":case"dimension":case"number":case"fontweight":return!0;default:return!1}}async function Fi(t){return new Promise(e=>{t.file(i=>e(i),()=>e(null))})}function q(t,e){return y(o`<span class="primitive-preview__sample" style="--theme-workbench-preview-sample-size:1rem"><i>t</i></span>`)}function je(t){return y(o`<span class="primitive-preview__sample" style=${X(t)}>Ag</span>`)}function Ue(t,e,i={}){return y(o`<span class="primitive-preview__typography-sample" style=${Q(t,e)}>${i.sampleText??"Ty"}</span>`,{className:"primitive-preview--typography",size:i.size})}function J(t){if(t.kind==="semantic")return Ci(t);const e=t.primitive;if(!e)return l;const i=ae(e.value)&&e.resolvedValue?e.resolvedValue:e.value;if(e.type==="fontWeight")return O(i);if(e.type==="fontFamily")return je(i);if(e.type==="number")return A();if(e.type==="duration"){if(ae(e.value)){const{value:r,unit:n}=He(e.resolvedValue,e.unit||"ms");return q()}return q(e.value,e.unit)}return e.type==="dimension"?N():e.type==="shadow"?L(e.shadow):e.type==="border"?V(e.border,e.resolvedValue):e.type==="typography"?Ue(e.typography,e.resolvedValue):z(i)}function qe(t){if(t.kind==="semantic")return Je(t.value);const e=t.primitive;return e?e.type==="shadow"?e.value:e.type==="border"?e.resolvedValue||e.value:e.type==="typography"?e.value:(e.type==="duration"||e.type==="dimension")&&e.unit?`${e.value}${e.unit}`:e.value:t.value}function Je(t){const e=t.match(/^\{([^}]+)\}$/);return e?e[1]:t}function Ci(t){switch(t.tokenType){case"fontWeight":return O(t.resolvedValue);case"fontFamily":return je(t.resolvedValue);case"number":return A(t.resolvedValue);case"duration":{const{value:e,unit:i}=He(t.resolvedValue,"ms");return q()}case"dimension":return N();case"shadow":return L();case"border":return V(void 0,t.resolvedValue);case"typography":return Ue(void 0,t.resolvedValue);default:return z(t.resolvedValue||t.value)}}function He(t,e){const i=t.trim(),r=i.match(/^(-?\d*\.?\d+)\s*([a-z%]+)$/i);return r?{value:r[1],unit:r[2]}:{value:i||"0",unit:e}}function ae(t){return/^\{[^}]+\}$/.test(t.trim())}class Ei extends S{constructor(){super(),this.onDocumentPointerDown=e=>{if(!this.createMenuOpen)return;e.composedPath().some(n=>n===this||n instanceof Element&&!!n.closest?.(".create-wrap"))||this.closeCreateMenu()},this.items=[],this.isLoading=!1,this.errorMessage="",this.searchTerm="",this.kindFilter="all",this.categoryFilter="all",this.sortColumn="name",this.sortDirection="asc",this.hasActiveSort=!1,this.createMenuOpen=!1,this.createMenuFocusIndex=-1,this.reorderMode=!1,this.reorderItems=[],this.draggedItemPath="",this.orderSaveErrorMessage="",this.isSavingReorder=!1}static{this.properties={items:{attribute:!1},isLoading:{type:Boolean},errorMessage:{type:String},searchTerm:{state:!0},kindFilter:{state:!0},categoryFilter:{state:!0},sortColumn:{state:!0},sortDirection:{state:!0},hasActiveSort:{state:!0},createMenuOpen:{state:!0},createMenuFocusIndex:{state:!0},reorderMode:{state:!0},reorderItems:{state:!0},draggedItemPath:{state:!0},orderSaveErrorMessage:{state:!0},isSavingReorder:{state:!0}}}static{this.styles=[G,u`
    :host {
      display: block;
      color: var(--theme-workbench-text-color);
      --theme-workbench-text-color: #1b264f;
      --theme-workbench-text-muted: #5f6876;
      --theme-workbench-text-subtle: #435066;
      --theme-workbench-border-color: #d8d7d9;
      --theme-workbench-border-soft: #eceef2;
      --theme-workbench-border-softer: #e1e6ed;
      --theme-workbench-border-hover: #c9d2df;
      --theme-workbench-surface-color: #fff;
      --theme-workbench-surface-subtle: #f6f7f9;
      --theme-workbench-surface-hover: #fbfcfd;
      --theme-workbench-surface-active: #edf2f8;
      --theme-workbench-shadow-soft: 0 8px 20px rgba(23, 32, 51, 0.08);
    }

    .stack {
      display: grid;
      gap: 1rem;
    }

    .toolbar {
      display: grid;
      grid-template-columns: auto auto minmax(0, 1fr) 9rem 12rem;
      gap: 1rem;
      align-items: center;
    }

    .create-wrap {
      position: relative;
      justify-self: start;
      z-index: 20;
    }

    .create-button {
      min-width: 8rem;
    }

    .reorder-button {
      justify-self: start;
      white-space: nowrap;
    }

    .create-button__content {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
    }

    .create-button__chevron {
      width: 0.875rem;
      height: 0.875rem;
      display: inline-flex;
      flex: 0 0 auto;
    }

    .create-button__chevron svg {
      transform: rotate(-90deg);
      transform-origin: 50% 50%;
      transition: transform 100ms cubic-bezier(0.1, 0, 0.9, 1);
      width: 100%;
      height: 100%;
    }

    .create-button[aria-expanded="true"] .create-button__chevron svg {
      transform: rotate(0deg);
    }

    .create-menu {
      position: absolute;
      top: calc(100% + 0.35rem);
      left: 0;
      z-index: 1000;
      min-width: 12rem;
      padding: 0.35rem;
      border: 1px solid var(--theme-workbench-border-color);
      border-radius: 0.375rem;
      background: var(--theme-workbench-surface-color);
      box-shadow: var(--theme-workbench-shadow-soft);
      display: grid;
      gap: 0.125rem;
    }

    .create-menu uui-button {
      width: 100%;
      --uui-button-height: 2.375rem;
      --uui-button-font-weight: 600;
      --uui-button-border-radius: 0.25rem;
      --uui-button-padding-left-factor: 0.9;
      --uui-button-padding-right-factor: 0.9;
      --uui-button-color: var(--theme-workbench-text-color);
      --uui-button-color-hover: var(--theme-workbench-text-color);
      --uui-button-background-color: transparent;
      --uui-button-background-color-hover: var(--theme-workbench-surface-subtle);
      --uui-button-background-color-focus: var(--theme-workbench-surface-subtle);
      --uui-button-border-color: transparent;
      --uui-button-border-color-hover: transparent;
    }

    .filter-group {
      display: inline-grid;
      grid-template-columns: minmax(0, 1fr);
      gap: 0;
      align-items: stretch;
      width: 100%;
      border: 1px solid var(--theme-workbench-border-color);
      border-radius: 0.25rem;
      background: var(--theme-workbench-surface-color);
      overflow: hidden;
    }

    .control {
      min-width: 0;
    }

    .collection-box {
      overflow: hidden;
      --uui-box-default-padding: 0;
    }

    uui-input,
    uui-select {
      height: 100%;
      width: 100%;
      --uui-color-border-standalone: transparent;
      --uui-select-border-color: transparent;
      --uui-input-border-color: transparent;
      --uui-color-border-emphasis: transparent;
    }

    uui-input::part(input),
    uui-select::part(select) {
      border: 0;
      border-radius: 0;
      background: var(--theme-workbench-surface-color);
      min-height: 2.5rem;
      box-shadow: none;
    }

    .table-wrap {
      overflow-x: auto;
    }

    table {
      width: 100%;
      border-collapse: collapse;
      table-layout: fixed;
    }

    th,
    td {
      padding: 0 0.875rem;
      border-top: 1px solid var(--theme-workbench-border-soft);
      vertical-align: middle;
      text-align: left;
      font-size: 1rem;
      height: 42px;
    }

    tbody tr:first-child td {
      border-top: 0;
    }

    tbody tr {
      cursor: pointer;
    }

    tbody tr:hover td,
    tbody tr:focus-within td {
      background: var(--theme-workbench-surface-hover);
    }

    tbody tr:focus-visible {
      outline: 2px solid var(--uui-color-interactive-emphasis, #2152a3);
      outline-offset: -2px;
    }

    tbody tr[data-reorder-mode="true"] {
      cursor: grab;
    }

    tbody tr[data-reorder-mode="true"][data-dragging="true"] {
      opacity: 0.65;
    }

    th {
      color: var(--theme-workbench-text-color);
      background: var(--theme-workbench-surface-subtle);
      font-size: 0.78rem;
      font-weight: 700;
      letter-spacing: 0.01em;
      white-space: nowrap;
      padding: 0 0.875rem;
    }

    th.reorder-column {
      width: 1rem;
      padding-left: 0.5rem;
      padding-right: 0.5rem;
    }

    th.name-column {
      width: 31%;
    }

    th.value-column {
      width: 23%;
    }

    th.type-column {
      width: 12%;
    }

    th.usage-column {
      width: 8%;
    }

    th.actions-column {
      width: 22%;
      text-align: right;
    }

    .sort-button {
      width: 100%;
      --uui-button-height: auto;
      --uui-button-font-weight: 700;
      --uui-button-padding-left-factor: 0;
      --uui-button-padding-right-factor: 0;
      --uui-button-color: var(--theme-workbench-text-color);
      --uui-button-color-hover: var(--theme-workbench-text-color);
      --uui-button-background-color: transparent;
      --uui-button-background-color-hover: transparent;
      --uui-button-background-color-focus: transparent;
      --uui-button-border-color: transparent;
      --uui-button-border-color-hover: transparent;
    }

    .sort-button[disabled] {
      opacity: 0.6;
    }

    .sort-button__content {
      width: 100%;
      display: inline-flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.35rem;
      padding: 0.7rem 0;
    }

    .sort-indicator {
      color: var(--theme-workbench-text-muted);
      width: 0.9rem;
      height: 0.9rem;
      flex: 0 0 auto;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      opacity: 0.55;
    }

    th:hover .sort-indicator,
    th:focus-within .sort-indicator,
    th[aria-sort="ascending"] .sort-indicator,
    th[aria-sort="descending"] .sort-indicator {
      opacity: 1;
      color: var(--theme-workbench-text-color);
    }

    .reorder-cell {
      width: 3.25rem;
      padding-left: 0.5rem;
      padding-right: 0.5rem;
    }

    .reorder-handle {
      width: 2rem;
      --uui-button-height: 2rem;
      --uui-button-padding-left-factor: 0;
      --uui-button-padding-right-factor: 0;
      --uui-button-color: var(--theme-workbench-text-subtle);
      --uui-button-color-hover: var(--theme-workbench-text-color);
      --uui-button-background-color: transparent;
      --uui-button-background-color-hover: var(--theme-workbench-surface-active);
      --uui-button-background-color-focus: var(--theme-workbench-surface-active);
      --uui-button-border-color: transparent;
      --uui-button-border-color-hover: transparent;
    }

    .reorder-handle:hover,
    .reorder-handle:focus-visible {
      color: var(--theme-workbench-text-color);
    }

    .reorder-handle:active {
      cursor: grabbing;
    }

    .reorder-handle uui-icon {
      width: 1rem;
      height: 1rem;
    }

    .name-cell,
    .type-cell,
    .value-cell,
    .usage-cell {
      min-width: 0;
    }

    .token-name__path {
      display: block;
      color: inherit;
      font-family: "Lato", "Helvetica Neue", Helvetica, Arial, sans-serif;
      font-size: 14px;
      line-height: 19px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .token-name--semantic {
      padding-left: 1rem;
      opacity: 0.7;
    }

    .type-copy {
      color: var(--theme-workbench-text-subtle);
      font-size: 0.875rem;
      line-height: 1.2;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .token-row--semantic .type-copy {
      opacity: 0.7;
    }

    .value-wrap {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      min-width: 0;
      width: 100%;
    }

    .preview-wrap {
      --theme-workbench-preview-size: 36px;
      --theme-workbench-preview-expanded-size: var(--theme-workbench-preview-inner-size);
      --theme-workbench-preview-sample-size: 1.3rem;
      flex: 0 0 auto;
      width: 42px;
      height: 42px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .preview-wrap .primitive-preview--dimension {
      width: var(--theme-workbench-preview-expanded-size);
      flex-basis: var(--theme-workbench-preview-expanded-size);
      --theme-workbench-preview-size: var(--theme-workbench-preview-expanded-size);
    }

    .semantic-value-wrap {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      min-width: 0;
      width: 100%;
      padding-left: 1rem;
    }

    .value-copy {
      flex: 1 1 auto;
      min-width: 0;
    }

    .value-text {
      display: block;
      min-width: 0;
      color: inherit;
      font-family: "Lato", "Helvetica Neue", Helvetica, Arial, sans-serif;
      font-size: 14px;
      line-height: 1;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      word-break: normal;
    }

    .semantic-value-wrap .value-text {
      opacity: 0.7;
    }

    .usage-wrap {
      display: inline-flex;
      align-items: center;
      justify-content: flex-start;
      min-width: 0;
      width: 100%;
    }

    .relationship-count {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 1.5rem;
      min-height: 1.5rem;
      padding: 0;
      border: 1px solid var(--theme-workbench-border-softer);
      border-radius: 999px;
      background: var(--theme-workbench-surface-subtle);
      color: var(--theme-workbench-text-subtle);
      font-size: 12px;
      font-weight: 700;
      line-height: 1;
      white-space: nowrap;
    }

    button.relationship-count {
      cursor: pointer;
      font-family: inherit;
    }

    button.relationship-count:hover,
    button.relationship-count:focus-visible {
      border-color: var(--theme-workbench-border-hover);
      background: var(--theme-workbench-surface-active);
      color: var(--theme-workbench-text-color);
      outline: none;
    }

    .action-bar {
      display: flex;
      align-items: center;
      justify-content: end;
      gap: 0.125rem;
      width: 100%;
      opacity: 0;
      visibility: hidden;
      pointer-events: none;
      transition: opacity 120ms ease;
    }

    tbody tr:hover .action-bar,
    tbody tr:focus-within .action-bar {
      opacity: 1;
      visibility: visible;
      pointer-events: auto;
    }

    tbody tr[data-reorder-mode="true"] .action-bar {
      opacity: 0;
      visibility: hidden;
      pointer-events: none;
    }

    .action-button {
      --uui-button-padding-left-factor: 0.5;
      --uui-button-padding-right-factor: 0.5;
      min-width: 2rem;
    }

    .action-icon {
      width: 1rem;
      height: 1rem;
      display: inline-block;
    }

    .actions {
      display: flex;
      justify-content: end;
      align-items: center;
      width: 90px;
      margin-left: auto;
    }

    .state {
      display: grid;
      gap: 0.75rem;
      padding: 1.5rem;
      justify-items: start;
    }

    .state-title {
      margin: 0;
      font-size: 1rem;
      font-weight: 700;
      color: var(--theme-workbench-text-color);
    }

    .state-copy {
      margin: 0;
      color: var(--theme-workbench-text-muted);
    }

    .sr-only {
      position: absolute;
      width: 1px;
      height: 1px;
      padding: 0;
      margin: -1px;
      overflow: hidden;
      clip: rect(0, 0, 0, 0);
      white-space: nowrap;
      border: 0;
    }

    @media (max-width: 900px) {
      .toolbar {
        grid-template-columns: 1fr;
      }

      .filter-group {
        width: 100%;
      }

      th,
      td {
        padding: 0.55rem 0.75rem;
      }

      th.reorder-column,
      .reorder-cell {
        padding-left: 0.35rem;
        padding-right: 0.35rem;
      }
    }
  `]}connectedCallback(){super.connectedCallback(),document.addEventListener("pointerdown",this.onDocumentPointerDown)}disconnectedCallback(){document.removeEventListener("pointerdown",this.onDocumentPointerDown),super.disconnectedCallback()}updated(e){e.has("createMenuOpen")&&this.createMenuOpen&&this.updateComplete.then(()=>this.focusCreateMenuItem(this.createMenuFocusIndex>=0?this.createMenuFocusIndex:0))}emit(e,i){this.dispatchEvent(new CustomEvent(e,{detail:i}))}openEdit(e){this.reorderMode||this.emit("edit-token",e)}openDelete(e,i){e.stopPropagation(),this.emit("delete-token",i)}openRelationships(e,i){e.stopPropagation(),this.emit("open-token-relationships",{item:i,origin:e.currentTarget instanceof HTMLElement?e.currentTarget:null})}onRowClick(e){this.openEdit(e)}onRowKeyDown(e,i){this.reorderMode||e.target!==e.currentTarget||e.key!=="Enter"&&e.key!==" "||(e.preventDefault(),this.openEdit(i))}onSearchInput(e){this.searchTerm=e.target.value}onTypeFilterChange(e){this.kindFilter=e.target.value}onCategoryFilterChange(e){this.categoryFilter=e.target.value}clearSearch(){this.searchTerm="",this.kindFilter="all",this.categoryFilter="all"}toggleSort(e){if(!(this.reorderMode||this.isSavingReorder)){if(this.sortColumn===e){this.sortDirection=this.hasActiveSort&&this.sortDirection==="asc"?"desc":"asc",this.hasActiveSort=!0;return}this.sortColumn=e,this.sortDirection="asc",this.hasActiveSort=!0}}toggleCreateMenu(){if(this.createMenuOpen){this.closeCreateMenu();return}this.openCreateMenu(0)}closeCreateMenu(){this.createMenuOpen=!1,this.createMenuFocusIndex=-1}openCreateMenu(e=0){this.createMenuOpen=!0,this.createMenuFocusIndex=e}createPrimitive(){this.closeCreateMenu(),this.emit("add-primitive"),this.focusCreateButton()}createSemantic(){this.closeCreateMenu(),this.emit("add-semantic"),this.focusCreateButton()}get isFiltered(){return this.searchTerm.trim().length>0||this.kindFilter!=="all"||this.categoryFilter!=="all"}get filteredItems(){const e=this.searchTerm.trim().toLowerCase();return this.items.filter(i=>this.kindFilter==="primitive"&&i.kind!=="primitive"||this.kindFilter==="semantic"&&i.kind!=="semantic"||this.categoryFilter!=="all"&&i.tokenType!==this.categoryFilter?!1:e?[i.label,i.path,i.kind,i.tokenTypeLabel,i.value,i.resolvedValue,i.dependencies.join(" ")].join(" ").toLowerCase().includes(e):!0)}get visibleItems(){const e=[...this.filteredItems];return this.hasActiveSort&&e.sort((i,r)=>this.compareItems(i,r)),e}get displayItems(){return this.reorderMode?this.reorderItems:this.visibleItems}compareItems(e,i){const r=this.sortDirection==="asc"?1:-1;switch(this.sortColumn){case"type":return r*R(e.tokenTypeLabel,i.tokenTypeLabel,e.path,i.path);case"value":return r*R(getDisplayValue(e),getDisplayValue(i),e.path,i.path);case"relationships":return r*Ii(e,i);default:return r*R(e.path,i.path,e.label,i.label)}}enterReorderMode(){this.isFiltered||this.isSavingReorder||(this.closeCreateMenu(),this.hasActiveSort=!1,this.reorderItems=[...this.filteredItems],this.orderSaveErrorMessage="",this.draggedItemPath="",this.reorderMode=!0)}requestReorderSave(){!this.reorderMode||this.isSavingReorder||(this.isSavingReorder=!0,this.orderSaveErrorMessage="",this.emit("save-token-order",{orderedPaths:this.reorderItems.map(e=>e.path),complete:e=>{if(this.isSavingReorder=!1,this.draggedItemPath="",e.success){this.items=[...this.reorderItems],this.reorderMode=!1,this.reorderItems=[],this.orderSaveErrorMessage="";return}this.orderSaveErrorMessage=e.message??"Could not save token order."}}))}moveItemByOffset(e,i){const r=this.reorderItems.findIndex(c=>c.path===e);if(r<0)return;const n=r+i;if(n<0||n>=this.reorderItems.length)return;const a=[...this.reorderItems],[s]=a.splice(r,1);a.splice(n,0,s),this.reorderItems=a}reorderDraggedItem(e,i){if(!this.draggedItemPath||this.draggedItemPath===e)return;const r=this.reorderItems.findIndex(w=>w.path===this.draggedItemPath),n=this.reorderItems.findIndex(w=>w.path===e);if(r<0||n<0)return;const a=[...this.reorderItems],[s]=a.splice(r,1),c=a.findIndex(w=>w.path===e),m=i?c+1:c;a.splice(m,0,s),this.reorderItems=a}onRowDragStart(e,i){if(!this.reorderMode){e.preventDefault();return}this.draggedItemPath=i.path,e.dataTransfer?.setData("text/plain",i.path),e.dataTransfer&&(e.dataTransfer.effectAllowed="move")}onRowDragOver(e){!this.reorderMode||!this.draggedItemPath||(e.preventDefault(),e.dataTransfer&&(e.dataTransfer.dropEffect="move"))}onRowDrop(e,i){if(!this.reorderMode||!this.draggedItemPath)return;e.preventDefault();const n=e.currentTarget.getBoundingClientRect(),a=e.clientY>n.top+n.height/2;this.reorderDraggedItem(i.path,a)}onRowDragEnd(){this.draggedItemPath=""}onHandleKeyDown(e,i){if(!(!this.reorderMode||this.isSavingReorder)){if(e.key==="ArrowUp"){e.preventDefault(),e.stopPropagation(),this.moveItemByOffset(i.path,-1);return}e.key==="ArrowDown"&&(e.preventDefault(),e.stopPropagation(),this.moveItemByOffset(i.path,1))}}renderPreview(e){return J(e)}renderType(e){return o`<span class="type-copy">${e.tokenTypeLabel}</span>`}renderStatus(e){const i=e.usageCount??0;return i===0?l:o`
      <div class="usage-wrap">
        <button
          class="relationship-count"
          type="button"
          title=${`Show tokens that use ${e.path}`}
          aria-label=${`Show ${i} token${i===1?"":"s"} using ${e.path}`}
          @click=${r=>this.openRelationships(r,e)}
          @keydown=${r=>r.stopPropagation()}>
          ${i}
        </button>
      </div>
    `}renderActions(e){return o`
      <uui-action-bar class="action-bar">
        <uui-button
          class="action-button"
          look="secondary"
          compact
          label="Edit token"
          title="Edit"
          aria-label="Edit token"
          @click=${i=>{i.stopPropagation(),this.openEdit(e)}}
          @keydown=${i=>i.stopPropagation()}>
          <uui-icon class="action-icon" name="icon-edit" aria-hidden="true"></uui-icon>
        </uui-button>
        <uui-button
          class="action-button"
          look="secondary"
          compact
          label="Delete token"
          title="Delete"
          aria-label="Delete token"
          @click=${i=>this.openDelete(i,e)}
          @keydown=${i=>i.stopPropagation()}>
          <uui-icon class="action-icon" name="icon-remove" aria-hidden="true"></uui-icon>
        </uui-button>
      </uui-action-bar>
    `}renderReorderHandle(e){return this.reorderMode?o`
      <td class="reorder-cell">
        <uui-button
          class="reorder-handle"
          look="placeholder"
          compact
          aria-label=${`Reorder ${e.path}. Use drag and drop or arrow keys.`}
          title="Drag to reorder"
          @click=${i=>i.stopPropagation()}
          @keydown=${i=>this.onHandleKeyDown(i,e)}>
          <uui-icon name="icon-height" aria-hidden="true"></uui-icon>
        </uui-button>
      </td>
    `:l}renderSortHeader(e,i,r){const n=this.hasActiveSort&&this.sortColumn===i,a=n?this.sortDirection==="asc"?"ascending":"descending":"none";return o`
      <th class=${r} scope="col" aria-sort=${a}>
        <uui-button
          class="sort-button"
          look="placeholder"
          compact
          ?disabled=${this.reorderMode||this.isSavingReorder}
          @click=${()=>this.toggleSort(i)}>
          <span class="sort-button__content">
            <span>${e}</span>
            <span class="sort-indicator" aria-hidden="true">${Ti(n?this.sortDirection:null)}</span>
          </span>
          <span class="sr-only">Sort by ${e}. Current order ${a}.</span>
        </uui-button>
      </th>
    `}renderToolbar(){const e=[{name:"All",value:"all",selected:this.kindFilter==="all"},{name:"Primitive",value:"primitive",selected:this.kindFilter==="primitive"},{name:"Semantic",value:"semantic",selected:this.kindFilter==="semantic"}],i=[{name:"All",value:"all",selected:this.categoryFilter==="all"},{name:"Color",value:"color",selected:this.categoryFilter==="color"},{name:"Typography",value:"typography",selected:this.categoryFilter==="typography"},{name:"Shadow",value:"shadow",selected:this.categoryFilter==="shadow"},{name:"Border",value:"border",selected:this.categoryFilter==="border"},{name:"Dimension",value:"dimension",selected:this.categoryFilter==="dimension"},{name:"Duration",value:"duration",selected:this.categoryFilter==="duration"},{name:"Number",value:"number",selected:this.categoryFilter==="number"},{name:"Font Family",value:"fontFamily",selected:this.categoryFilter==="fontFamily"},{name:"Font Weight",value:"fontWeight",selected:this.categoryFilter==="fontWeight"}];return o`
      <div class="toolbar">
        <div class="create-wrap">
          <uui-button
            id="token-create-button"
            class="create-button"
            label="Create token"
            look="outline"
            aria-haspopup="menu"
            aria-expanded=${this.createMenuOpen?"true":"false"}
            aria-controls="token-create-menu"
            @click=${()=>this.toggleCreateMenu()}
            @keydown=${r=>this.onCreateButtonKeyDown(r)}>
            <span class="create-button__content">
              <span>Create</span>
              <span class="create-button__chevron" aria-hidden="true">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
                  <path d="m4 9 8 8 8-8"></path>
                </svg>
              </span>
            </span>
          </uui-button>
          ${this.createMenuOpen?o`
            <div
              id="token-create-menu"
              class="create-menu"
              role="menu"
              aria-labelledby="token-create-button"
              @keydown=${r=>this.onCreateMenuKeyDown(r)}>
              <uui-button
                look="placeholder"
                role="menuitem"
                compact
                tabindex=${this.createMenuFocusIndex===0?"0":"-1"}
                @click=${()=>this.createPrimitive()}>
                Primitive token
              </uui-button>
              <uui-button
                look="placeholder"
                role="menuitem"
                compact
                tabindex=${this.createMenuFocusIndex===1?"0":"-1"}
                @click=${()=>this.createSemantic()}>
                Semantic token
              </uui-button>
            </div>
          `:l}
        </div>
        <uui-button
          data-mark="toggle-sort-mode"
          class="reorder-button"
          look="outline"
          compact
          label=${this.reorderMode?"I'm done reordering":"Reorder"}
          type="button"
          color="default"
          ?disabled=${this.isFiltered||this.isSavingReorder}
          @click=${()=>this.reorderMode?this.requestReorderSave():this.enterReorderMode()}>
          <uui-icon name="icon-height" aria-hidden="true"></uui-icon>
          ${this.reorderMode?"I'm done reordering":"Reorder"}
        </uui-button>
        <div class="filter-group">
          <div class="control">
            <uui-input
              id="token-search"
              type="search"
              label="Filter tokens"
              placeholder="Type to filter..."
              .value=${this.searchTerm}
              ?disabled=${this.reorderMode||this.isSavingReorder}
              @input=${r=>this.onSearchInput(r)}>
            </uui-input>
          </div>
        </div>
        <div class="control">
          <uui-select
            id="token-kind-filter"
            label="Filter by token type"
            .options=${e}
            ?disabled=${this.reorderMode||this.isSavingReorder}
            @change=${r=>this.onTypeFilterChange(r)}>
          </uui-select>
        </div>
        <div class="control">
          <uui-select
            id="token-category-filter"
            label="Filter by category"
            .options=${i}
            ?disabled=${this.reorderMode||this.isSavingReorder}
            @change=${r=>this.onCategoryFilterChange(r)}>
          </uui-select>
        </div>
      </div>
    `}renderEmptyState(){return o`
      <uui-box class="collection-box">
        <div class="state">
          <p class="state-title">No tokens yet.</p>
          <p class="state-copy">Create a primitive token or add a semantic token.</p>
        </div>
      </uui-box>
    `}renderNoResultsState(){return o`
      <uui-box class="collection-box">
        <div class="state">
          <p class="state-title">No tokens match your search.</p>
          <uui-button label="Clear search" look="secondary" @click=${()=>this.clearSearch()}>
            Clear search
          </uui-button>
        </div>
      </uui-box>
    `}renderErrorState(){return o`
      <uui-box class="collection-box">
        <div class="state">
          <p class="state-title">Could not load tokens.</p>
          <uui-button label="Retry load" look="secondary" @click=${()=>this.emit("retry-load")}>
            Retry
          </uui-button>
        </div>
      </uui-box>
    `}renderLoadingState(){return o`
      <uui-box class="collection-box">
        <div class="state">
          <p class="state-copy">Loading tokens...</p>
        </div>
      </uui-box>
    `}renderTable(){return o`
      <uui-box class="collection-box">
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                ${this.reorderMode?o`<th class="reorder-column" scope="col"><span class="sr-only">Reorder</span></th>`:l}
                ${this.renderSortHeader("Name","name","name-column")}
                ${this.renderSortHeader("Value","value","value-column")}
                ${this.renderSortHeader("Type","type","type-column")}
                ${this.renderSortHeader("Used by","relationships","usage-column")}
                <th class="actions-column" scope="col"><span class="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              ${this.displayItems.map(e=>o`
                <tr
                  class=${e.kind==="semantic"?"token-row token-row--semantic":"token-row"}
                  tabindex=${this.reorderMode?"-1":"0"}
                  draggable=${this.reorderMode?"true":"false"}
                  data-reorder-mode=${this.reorderMode?"true":"false"}
                  data-dragging=${this.draggedItemPath===e.path?"true":"false"}
                  @click=${()=>this.onRowClick(e)}
                  @keydown=${i=>this.onRowKeyDown(i,e)}
                  @dragstart=${i=>this.onRowDragStart(i,e)}
                  @dragover=${i=>this.onRowDragOver(i)}
                  @drop=${i=>this.onRowDrop(i,e)}
                  @dragend=${()=>this.onRowDragEnd()}>
                  ${this.renderReorderHandle(e)}
                  <td class="name-cell">
                    <div class="token-name__path ${e.kind==="semantic"?"token-name--semantic":""}">${e.path}</div>
                  </td>
                  <td class="value-cell">
                    ${e.kind==="semantic"?o`
                          <div class="semantic-value-wrap">
                            <div class="preview-wrap">${this.renderPreview(e)}</div>
                            <div class="value-copy">
                              <span class="value-text">${se(e)}</span>
                            </div>
                          </div>
                        `:o`
                          <div class="value-wrap">
                            <div class="preview-wrap">${this.renderPreview(e)}</div>
                            <div class="value-copy">
                              <span class="value-text">${se(e)}</span>
                            </div>
                          </div>
                        `}
                  </td>
                  <td class="type-cell">${this.renderType(e)}</td>
                  <td class="usage-cell">${this.renderStatus(e)}</td>
                  <td><div class="actions">${this.renderActions(e)}</div></td>
                </tr>
              `)}
            </tbody>
          </table>
        </div>
      </uui-box>
    `}render(){return o`
      <div class="stack">
        ${this.renderToolbar()}
        ${this.orderSaveErrorMessage?o`<uui-alert color="danger">${this.orderSaveErrorMessage}</uui-alert>`:l}
        ${this.isLoading?this.renderLoadingState():this.errorMessage?this.renderErrorState():this.items.length===0?this.renderEmptyState():this.visibleItems.length===0?this.renderNoResultsState():this.renderTable()}
      </div>
    `}onCreateButtonKeyDown(e){if(e.key==="ArrowDown"||e.key==="Enter"||e.key===" "){e.preventDefault(),this.openCreateMenu(0);return}e.key==="ArrowUp"&&(e.preventDefault(),this.openCreateMenu(1))}onCreateMenuKeyDown(e){if(this.createMenuOpen){if(e.key==="Escape"){e.preventDefault(),this.closeCreateMenu(),this.focusCreateButton();return}if(e.key==="ArrowDown"){e.preventDefault(),this.moveCreateMenuFocus(1);return}if(e.key==="ArrowUp"){e.preventDefault(),this.moveCreateMenuFocus(-1);return}if(e.key==="Home"){e.preventDefault(),this.focusCreateMenuItem(0);return}e.key==="End"&&(e.preventDefault(),this.focusCreateMenuItem(1))}}moveCreateMenuFocus(e){const r=this.createMenuFocusIndex<0?0:(this.createMenuFocusIndex+e+2)%2;this.focusCreateMenuItem(r)}focusCreateMenuItem(e){this.createMenuFocusIndex=e,this.getCreateMenuItems()[e]?.focus()}focusCreateButton(){this.renderRoot.querySelector("#token-create-button")?.focus()}getCreateMenuItems(){return Array.from(this.renderRoot.querySelectorAll(".create-menu [role='menuitem']"))}}customElements.define("theme-token-list",Ei);function se(t){return t.kind==="semantic"?o`${Je(t.value)}`:qe(t)}function R(t,e,i,r){const n=t.localeCompare(e,void 0,{sensitivity:"base",numeric:!0});return n!==0?n:i.localeCompare(r,void 0,{sensitivity:"base",numeric:!0})}function Ii(t,e){const i=t.usageCount??0,r=e.usageCount??0;return i!==r?r-i:R(t.path,e.path,t.label,e.label)}function Ti(t){return o`
    <uui-symbol-sort
      ?active=${t!==null}
      ?descending=${t==="desc"}>
    </uui-symbol-sort>
  `}function Ge(t){return t.trim().toLowerCase().replace(/[^a-z0-9.-]+/g,".").replace(/\.+/g,".").split(".").map(e=>e.trim()).filter(e=>!!e).join(".")}function le(t){return Ge(t)}function Pi(t){if(t.length<2)return"Semantic alias must be at least 2 characters.";const e=t.split(".");if(e.length===0)return"Semantic alias is invalid.";for(const i of e){if(i.length<2)return"Each semantic segment must be at least 2 characters.";if(!/^[a-z]/.test(i))return"Each semantic segment must start with a letter.";if(!/^[a-z0-9-]+$/.test(i))return"Semantic aliases can only use lowercase letters, numbers, hyphens and dots.";if(!/[a-z0-9]$/.test(i))return"Each semantic segment must end with a letter or number."}return""}function Di(t){const e=Ge(t),i=e;return t.trim()?{alias:e,path:i,errorMessage:Pi(e)}:{alias:e,path:i,errorMessage:"Semantic name is required."}}class Mi extends S{constructor(){super(),this.onDocumentPointerDown=e=>{if(!this.sourceMenuOpen)return;e.composedPath().some(n=>n===this||n instanceof Element&&!!n.closest?.(".semantic-source-select"))||this.closeSourceMenu()},this.open=!1,this.title="Add Semantic Token",this.model=_i(),this.sourceItems=[],this.existingPaths=[],this.errorMessage="",this.isSaving=!1,this.embedded=!1,this.relationshipModel=void 0,this.focusRelationships=!1,this.labelError="",this.sourceError="",this.hasSubmitted=!1,this.touchedFields=de(),this.sourceMenuOpen=!1,this.sourceMenuFocusIndex=-1}static{this.properties={open:{type:Boolean,reflect:!0},title:{type:String},model:{attribute:!1},sourceItems:{attribute:!1},existingPaths:{attribute:!1},errorMessage:{type:String},isSaving:{type:Boolean},embedded:{type:Boolean},relationshipModel:{attribute:!1},focusRelationships:{type:Boolean},labelError:{state:!0},sourceError:{state:!0},hasSubmitted:{state:!0},touchedFields:{state:!0},sourceMenuOpen:{state:!0},sourceMenuFocusIndex:{state:!0}}}static{this.styles=[ke,be,ye,G,u`
      :host {
        --theme-workbench-text-color: var(--theme-workbench-text-color, #1b264f);
        --theme-workbench-text-muted: var(--theme-workbench-text-muted, #5f6876);
        --theme-workbench-border-color: var(--theme-workbench-border-color, #d8d7d9);
        --theme-workbench-border-soft: var(--theme-workbench-border-soft, #eceef2);
        --theme-workbench-border-hover: var(--theme-workbench-border-hover, #c9d2df);
        --theme-workbench-surface-color: var(--theme-workbench-surface-color, #fff);
        --theme-workbench-surface-subtle: var(--theme-workbench-surface-subtle, #f6f7f9);
        --theme-workbench-surface-hover: var(--theme-workbench-surface-hover, #fbfcfd);
        --theme-workbench-shadow-soft: 0 8px 20px rgba(23, 32, 51, 0.08);
      }

      .label-input {
        width: 100%;
      }

      .semantic-source-select {
        position: relative;
        width: 100%;
        min-width: 0;
      }

      .semantic-source-select__button {
        display: inline-flex;
        width: 100%;
        min-width: 0;
        min-height: var(--uui-select-height, var(--uui-size-11, 33px));
        align-items: center;
        gap: 0.75rem;
        padding:
          var(--uui-select-padding-y, var(--uui-size-1, 3px))
          var(--uui-select-padding-x, var(--uui-size-2, 6px));
        border: 1px solid var(--uui-select-border-color, var(--uui-color-border, #d8d7d9));
        border-radius: var(--uui-border-radius, 3px);
        background-color: var(--uui-select-background-color, var(--uui-color-surface, #fff));
        color: var(--uui-select-text-color, var(--uui-color-text, var(--theme-workbench-text-color)));
        font-family: inherit;
        font-size: var(--uui-select-font-size, inherit);
        line-height: 1.2;
        text-align: left;
        cursor: pointer;
        box-sizing: border-box;
        transition: all 150ms ease;
      }

      .semantic-source-select__button[disabled] {
        cursor: default;
        opacity: 0.65;
      }

      .semantic-source-select__button:hover:not([disabled]) {
        border-color: var(--uui-color-border-emphasis, var(--theme-workbench-border-hover));
        background: var(--theme-workbench-surface-hover);
      }

      .semantic-source-select__button:focus-visible,
      .semantic-source-select__option:focus-visible {
        outline: 2px solid var(--uui-color-interactive-emphasis, #2152a3);
        outline-offset: 2px;
      }

      .semantic-source-select__button[aria-expanded="true"] {
        border-color: var(--uui-color-border-emphasis, var(--theme-workbench-border-hover));
      }

      .semantic-source-select__menu {
        position: absolute;
        top: calc(100% + 0.35rem);
        left: 0;
        right: 0;
        z-index: 1000;
        max-width: 100%;
        max-height: 16rem;
        overflow-y: auto;
        padding: 0.35rem;
        border: 1px solid var(--theme-workbench-border-color);
        border-radius: 0.375rem;
        background: #fff;
        box-shadow: var(--uui-shadow-depth-3, var(--theme-workbench-shadow-soft));
        box-sizing: border-box;
      }

      .semantic-source-select__option {
        width: 100%;
        min-width: 0;
        display: flex;
        align-items: center;
        gap: 0.75rem;
        padding: 0.5rem 0.625rem;
        border: 0;
        border-radius: 0.25rem;
        background: transparent;
        color: var(--theme-workbench-text-color);
        font: inherit;
        text-align: left;
        cursor: pointer;
      }

      .semantic-source-select__option:hover,
      .semantic-source-select__option:focus-visible {
        background: var(--theme-workbench-surface-subtle);
      }

      .semantic-source-select__option[aria-selected="true"] {
        background: var(--theme-workbench-surface-subtle);
      }

      .semantic-source-select__preview {
        --theme-workbench-preview-size: 36px;
        --theme-workbench-preview-expanded-size: var(--theme-workbench-preview-inner-size);
        --theme-workbench-preview-sample-size: 1.15rem;
        flex: 0 0 auto;
        width: 42px;
        height: 42px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }

      .semantic-source-select__preview .primitive-preview--dimension {
        width: var(--theme-workbench-preview-expanded-size);
        flex-basis: var(--theme-workbench-preview-expanded-size);
      }

      .semantic-source-select__content {
        min-width: 0;
        flex: 1 1 auto;
        display: grid;
        gap: 0.1rem;
      }

      .semantic-source-select__name,
      .semantic-source-select__value {
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .semantic-source-select__name {
        color: var(--theme-workbench-text-color);
        font-size: 0.94rem;
        line-height: 1.3;
      }

      .semantic-source-select__value,
      .semantic-source-select__value {
        color: var(--theme-workbench-text-muted);
        font-size: 0.625rem;
        line-height: 1.2;
      }

      .semantic-source-select__chevron {
        width: 1rem;
        height: 1rem;
        flex: 0 0 auto;
        color: var(--theme-workbench-text-muted);
      }

      .semantic-source-select__chevron svg {
        width: 100%;
        height: 100%;
        display: block;
        transition: transform 120ms ease;
      }

      .semantic-source-select__button[aria-expanded="true"] .semantic-source-select__chevron svg {
        transform: rotate(180deg);
      }

      .relationship-stack {
        display: grid;
        gap: 1rem;
        padding-top: 1rem;
        border-top: 1px solid var(--theme-workbench-border-soft);
      }

      .preview-field {
        display: flex;
        align-items: center;
        min-height: 4.5rem;
      }

      .preview-field--stack {
        display: grid;
        justify-items: start;
        width: 100%;
        min-height: 0;
      }

      .preview-copy {
        margin: 0;
        color: var(--theme-workbench-text-color);
        font-size: 0.95rem;
        line-height: 1.45;
        overflow-wrap: anywhere;
      }

      .preview-copy--font-family {
        font-size: 1.5rem;
        line-height: 1;
      }

      .preview-copy--typography {
        width: 100%;
        max-width: 28rem;
      }

      .relationship-summary {
        display: grid;
        gap: 0.35rem;
      }

      .relationship-summary__title {
        margin: 0;
        font-size: 0.88rem;
        font-weight: 700;
        color: var(--theme-workbench-text-color);
      }

      .relationship-summary__value {
        margin: 0;
        color: var(--theme-workbench-text-muted);
        line-height: 1.5;
        overflow-wrap: anywhere;
      }

      .relationship-summary__arrow {
        color: var(--theme-workbench-text-muted);
      }
    `]}connectedCallback(){super.connectedCallback(),document.addEventListener("pointerdown",this.onDocumentPointerDown)}disconnectedCallback(){document.removeEventListener("pointerdown",this.onDocumentPointerDown),super.disconnectedCallback()}updated(e){e.has("open")&&this.open&&(this.labelError="",this.sourceError="",this.hasSubmitted=!1,this.touchedFields=de(),this.closeSourceMenu()),e.has("sourceMenuOpen")&&this.sourceMenuOpen&&this.updateComplete.then(()=>this.focusSourceOption(this.sourceMenuFocusIndex>=0?this.sourceMenuFocusIndex:0))}get isEditMode(){return!!this.model.originalPath?.trim()}get availableSources(){return this.sourceItems.filter(e=>e.kind==="primitive").filter(e=>e.tokenType===this.model.type).sort((e,i)=>e.path.localeCompare(i.path,void 0,{sensitivity:"base",numeric:!0}))}get selectedSource(){return this.availableSources.find(e=>e.path===this.model.sourcePath)}get typeOptions(){return[k("Color","color",this.model.type),k("Dimension","dimension",this.model.type),k("Number","number",this.model.type),k("Duration","duration",this.model.type),k("Font Family","fontFamily",this.model.type),k("Font Weight","fontWeight",this.model.type),k("Shadow","shadow",this.model.type),k("Border","border",this.model.type),k("Typography","typography",this.model.type)]}onTypeChange(e){const i=e.target.value,n=this.sourceItems.filter(a=>a.kind==="primitive").filter(a=>a.tokenType===i).some(a=>a.path===this.model.sourcePath)?this.model.sourcePath:"";this.model={...this.model,type:i,sourcePath:n},this.closeSourceMenu(),this.updateFieldValidation("source")}onLabelInput(e){const i=e.currentTarget;this.model={...this.model,label:i.value,path:le(i.value)},this.updateFieldValidation("label")}onSourceTriggerClick(){if(this.availableSources.length!==0){if(this.sourceMenuOpen){this.closeSourceMenu();return}this.openSourceMenu(this.getSelectedSourceIndex())}}onSourceTriggerKeyDown(e){if(this.availableSources.length!==0){if(e.key==="ArrowDown"||e.key==="Enter"||e.key===" "){e.preventDefault(),this.openSourceMenu(this.getSelectedSourceIndex());return}e.key==="ArrowUp"&&(e.preventDefault(),this.openSourceMenu(this.availableSources.length-1))}}onSourceListKeyDown(e){if(this.sourceMenuOpen){if(e.key==="Escape"){e.preventDefault(),this.closeSourceMenu(),this.focusSourceButton();return}if(e.key==="ArrowDown"){e.preventDefault(),this.moveSourceFocus(1);return}if(e.key==="ArrowUp"){e.preventDefault(),this.moveSourceFocus(-1);return}if(e.key==="Home"){e.preventDefault(),this.focusSourceOption(0);return}e.key==="End"&&(e.preventDefault(),this.focusSourceOption(this.availableSources.length-1))}}onSourceOptionClick(e){this.selectSource(e.path)}onSourceFieldFocusOut(e){const i=e.relatedTarget;i instanceof Node&&this.renderRoot.contains(i)||(this.closeSourceMenu(),this.onFieldBlur("source"))}onFieldBlur(e){this.touchedFields={...this.touchedFields,[e]:!0},this.validateField(e)}validateField(e){if(e==="label"){const r=Di(this.model.label);if(r.errorMessage){this.labelError=r.errorMessage;return}if(this.pathExists(r.path)){this.labelError="A semantic token with this alias already exists.";return}this.labelError="";return}if(!this.model.sourcePath){this.sourceError="Select a value token.";return}const i=this.availableSources.find(r=>r.path===this.model.sourcePath);this.sourceError=i?"":"Selected value token does not match the semantic type."}validateForm(){this.hasSubmitted=!0,this.validateField("label"),this.validateField("source");const e=this.labelError?"primitive-label":this.sourceError?"semantic-source":"";return e?(this.renderRoot.querySelector(`#${e}`)?.focus(),!1):!0}close(){this.isSaving||(this.closeSourceMenu(),this.dispatchEvent(new CustomEvent("close-editor")))}save(){const e={...this.model,label:this.model.label.trim(),path:le(this.model.label),sourcePath:this.model.sourcePath.trim()};this.model=e,this.validateForm()&&this.dispatchEvent(new CustomEvent("save-semantic",{detail:this.model}))}renderTypeField(){return d({label:"Type",forId:"semantic-type",required:!0,content:o`
        <uui-select
          id="semantic-type"
          label="Semantic token type"
          .options=${this.typeOptions}
          ?disabled=${this.isEditMode}
          @change=${e=>this.onTypeChange(e)}>
        </uui-select>
      `})}renderSourceField(){return d({label:"Value",labelId:"semantic-source-label",forId:"semantic-source",required:!0,error:this.sourceError,content:o`
        <div class="semantic-source-select" @focusout=${e=>this.onSourceFieldFocusOut(e)}>
          <button
            id="semantic-source"
            class="semantic-source-select__button"
            type="button"
            aria-label="Value"
            aria-labelledby=${this.selectedSource?"semantic-source-label semantic-source-selection":"semantic-source-label"}
            aria-describedby="semantic-source-error"
            aria-haspopup="listbox"
            aria-expanded=${this.sourceMenuOpen?"true":"false"}
            aria-controls="semantic-source-listbox"
            aria-invalid=${this.sourceError?"true":"false"}
            ?disabled=${this.availableSources.length===0}
            @click=${()=>this.onSourceTriggerClick()}
            @keydown=${e=>this.onSourceTriggerKeyDown(e)}>
            ${this.selectedSource?this.renderSourceOptionContent(this.selectedSource,"semantic-source-selection"):o`<span id="semantic-source-selection" class="semantic-source-select__content" aria-hidden="true"></span>`}
            <span class="semantic-source-select__chevron" aria-hidden="true">${Ri()}</span>
          </button>
          ${this.sourceMenuOpen?o`
                <div
                  id="semantic-source-listbox"
                  class="semantic-source-select__menu"
                  role="listbox"
                  aria-labelledby="semantic-source-label"
                  @keydown=${e=>this.onSourceListKeyDown(e)}>
                  ${this.availableSources.map((e,i)=>o`
                    <button
                      id=${`semantic-source-option-${i}`}
                      class="semantic-source-select__option"
                      type="button"
                      role="option"
                      aria-selected=${this.model.sourcePath===e.path?"true":"false"}
                      tabindex=${this.sourceMenuFocusIndex===i?"0":"-1"}
                      @click=${()=>this.onSourceOptionClick(e)}>
                      ${this.renderSourceOptionContent(e)}
                    </button>
                  `)}
                </div>
              `:o``}
        </div>
      `})}renderSourceOptionContent(e,i){return o`
      <span class="semantic-source-select__preview" aria-hidden="true">${J(e)}</span>
      <span id=${i??""} class="semantic-source-select__content">
        <span class="semantic-source-select__name">${e.path}</span>
        <span class="semantic-source-select__value">${qe(e)}</span>
      </span>
    `}renderNameField(){return we({label:"semantic",value:this.model.label,alias:this.model.path,error:this.labelError,onInput:e=>this.onLabelInput(e),onBlur:()=>this.onFieldBlur("label")})}renderPreviewField(){return d({label:"Preview",forId:"semantic-preview",content:o`
        <div id="semantic-preview" class=${this.selectedSource?.tokenType==="fontFamily"||this.selectedSource?.tokenType==="typography"?"preview-field preview-field--stack":"preview-field"}>
          ${this.renderSelectedSourcePreview()}
        </div>
      `})}renderSelectedSourcePreview(){const e=this.selectedSource,i=e?.primitive;return!e||!i?o``:i.type==="color"?z(i.value,{size:"large"}):i.type==="fontWeight"?O(i.value,{size:"large"}):i.type==="fontFamily"?o`
        <p class="preview-copy preview-copy--font-family" style=${X(i.value)}>
          A Quick brown fox jumps over the lazy dog
        </p>
      `:i.type==="number"?A(i.value,{size:"large"}):i.type==="dimension"?N({layout:"full",value:i.value,unit:i.unit??"px"}):i.type==="shadow"?L(i.shadow,{size:"large"}):i.type==="border"?V(i.border,void 0,{fill:!0}):i.type==="typography"?o`
        <p class="preview-copy preview-copy--typography" style=${Q(i.typography)}>
          Lorem ipsum dolor sit amet, consectetur adipiscing elit. Duis laoreet iaculis sodales.
        </p>
      `:o`
      <span class="semantic-source-select__preview" aria-hidden="true">${J(e)}</span>
    `}renderRelationshipSummary(){return o`
      <div class="relationship-stack">
        <div class="relationship-summary">
          <p class="relationship-summary__title">Value</p>
          <p class="relationship-summary__value">
            <span class="relationship-summary__arrow">→</span>
            ${this.model.sourcePath}
          </p>
        </div>
        <theme-token-relationships
          heading="Used by"
          .model=${this.relationshipModel}
          .interactive=${!0}
          .autofocusSection=${this.focusRelationships}
          emptyMessage="No other tokens">
        </theme-token-relationships>
      </div>
    `}render(){if(!this.open)return o``;const e={title:this.title,errorMessage:this.errorMessage,isSaving:this.isSaving,onClose:()=>this.close(),onSave:()=>this.save(),body:o`
        ${this.renderTypeField()}
        ${this.renderNameField()}
        ${this.renderSourceField()}
        ${this.renderPreviewField()}
        ${this.isEditMode?this.renderRelationshipSummary():o``}
      `};return this.embedded?H(e,!0):$e(e)}pathExists(e){if(!e)return!1;const i=this.model.originalPath?.trim().toLowerCase()??"";return this.existingPaths.some(r=>{const n=r.trim().toLowerCase();return n===e.toLowerCase()&&n!==i})}updateFieldValidation(e){if(!this.shouldShowFieldError(e)){this.clearFieldError(e);return}this.validateField(e)}shouldShowFieldError(e){return this.hasSubmitted||this.touchedFields[e]}clearFieldError(e){if(e==="label"){this.labelError="";return}this.sourceError=""}selectSource(e){this.model={...this.model,sourcePath:e},this.closeSourceMenu(),this.updateFieldValidation("source"),this.focusSourceButton()}openSourceMenu(e){this.availableSources.length!==0&&(this.sourceMenuOpen=!0,this.sourceMenuFocusIndex=Math.max(0,Math.min(e,this.availableSources.length-1)))}closeSourceMenu(){this.sourceMenuOpen=!1,this.sourceMenuFocusIndex=-1}moveSourceFocus(e){const i=this.availableSources.length;if(i===0)return;const r=this.sourceMenuFocusIndex<0?0:(this.sourceMenuFocusIndex+e+i)%i;this.focusSourceOption(r)}focusSourceOption(e){this.sourceMenuFocusIndex=e,this.getSourceOptionElements()[e]?.focus()}focusSourceButton(){this.renderRoot.querySelector("#semantic-source")?.focus()}getSelectedSourceIndex(){const e=this.availableSources.findIndex(i=>i.path===this.model.sourcePath);return e>=0?e:0}getSourceOptionElements(){return Array.from(this.renderRoot.querySelectorAll(".semantic-source-select__option[role='option']"))}}customElements.define("theme-semantic-editor",Mi);function k(t,e,i){return{name:t,value:e,selected:i===e}}function _i(){return{type:"color",label:"",path:"",originalPath:"",sourcePath:""}}function de(){return{label:!1,source:!1}}function Ri(){return o`
    <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
      <path d="M3 4.5 6 7.5 9 4.5"></path>
    </svg>
  `}const Bi=/^themes\.[^.]+\.semantic\.(.+)$/,zi=/^componentTokens\.(.+)$/;function Ke(t){const e=t.match(Bi);if(e)return e[1];const i=t.match(zi);return i?i[1]:t}function Xe(t,e,i,r){const n=Oi(r),a=new Set(e.map(m=>m.path)),s=Ni(t,i).filter(m=>!a.has(m)),c=Vi(s,n);return{rootPath:t,rootLabel:n.get(t)??C(t),rootCategory:"Semantic token",directCount:s.length,indirectCount:0,totalCount:s.length,directGroups:c,indirectGroups:[]}}function Vi(t,e){return t.length===0?[]:[{key:"semantic",label:"Semantic tokens",nodes:t.map(r=>({path:r,label:e.get(r)??C(r),category:"Semantic token"}))}]}function Ni(t,e){return Object.entries(e??{}).filter(([,i])=>i.includes(t)).map(([i])=>i).sort((i,r)=>i.localeCompare(r,void 0,{sensitivity:"base",numeric:!0}))}function Oi(t){if(!t)return new Map;try{let e=function(n,a){for(const[s,c]of Object.entries(n)){if(!c||typeof c!="object"||Array.isArray(c))continue;const m=Ke(a?`${a}.${s}`:s);if("$type"in c&&"$value"in c){const w=c.$extensions?.themeWorkbench?.label;r.set(m,w||C(m));continue}e(c,m)}};const i=JSON.parse(t),r=new Map;return e(i,""),r}catch{return new Map}}const p="/umbraco/management/api/v1/theme-workbench";class Ai extends Error{constructor(e,i,r,n,a,s){super(e),this.name="ApiError",this.status=i,this.bodyText=r,this.url=n,this.method=a,this.requestBody=s}}async function Li(t,e){if(t.ok)return await t.json();const i=await t.text();let r;if(i)try{r=JSON.parse(i)}catch{r=void 0}let n=ue(r)??(t.statusText||"Request failed.");const a=Ui(i,e.requestBody),s=Wi(e);throw t.status===400&&s==="save"&&!n.trim()&&a?n=`A token with the alias "${a}" already exists.`:t.status===400&&s==="save"&&!ue(r)?n="The token could not be saved. Check the highlighted fields.":t.status===409||/already exists/i.test(i)?n=a?`A token with the alias "${a}" already exists.`:"A token with this alias already exists.":t.status>=500&&(n=ji(s)),console.error("Theme Workbench API request failed.",{url:e.url,method:e.method,requestBody:e.requestBody,status:t.status,statusText:t.statusText,bodyText:i,responseData:r}),new Ai(n,t.status,i,e.url,e.method,e.requestBody)}function Wi(t){return t.method==="DELETE"&&(t.url.includes("/foundation-primitives")||t.url.includes("/semantic-tokens"))?"delete":t.method==="POST"&&t.url.endsWith("/foundation-primitives")||t.method==="POST"&&t.url.endsWith("/semantic-tokens")?"save":t.method==="POST"&&t.url.endsWith("/import")?"import":t.method==="POST"&&t.url.endsWith("/publish")?"publish":"load"}function ji(t){switch(t){case"delete":return"The token could not be deleted because of a server error.";case"import":return"The token JSON could not be imported because of a server error.";case"publish":return"Generated CSS could not be published because of a server error.";case"load":return"The workbench request failed because of a server error.";default:return"The token could not be saved because of a server error."}}function ue(t){const e=t?.message;if(typeof e=="string"&&e.trim())return e;const i=t?.detail;if(typeof i=="string"&&i.trim())return i;const r=t?.title;if(typeof r=="string"&&r.trim())return r}function Ui(t,e){if(!/already exists/i.test(t))return;const i=t.match(/[a-z-]+\.([a-z0-9.-]+)/i);if(i?.[1])return i[1];if(e)try{const r=JSON.parse(e);if(!r.path)return;const n=r.path.indexOf(".");return n>=0?r.path.slice(n+1):r.path}catch{return}}async function Ye(t){const i=await(await t.getContext(et))?.getLatestToken();return i?{Authorization:`Bearer ${i}`}:{}}async function v(t,e,i={}){const r=i.method??"GET",n=typeof i.body=="string"?i.body:void 0,a=await Ye(t),s=await fetch(e,{...i,credentials:"include",headers:{...a,...i.headers??{}}});return Li(s,{url:e,method:r,requestBody:n})}const h={async getState(t){return v(t,`${p}/state`)},async savePrimitive(t,e){const i=JSON.stringify(e);return console.debug("Theme Workbench save request.",{url:`${p}/foundation-primitives`,method:"POST",payload:e}),v(t,`${p}/foundation-primitives`,{method:"POST",headers:{"Content-Type":"application/json"},body:i})},async saveSemantic(t,e){const i=JSON.stringify(e);return v(t,`${p}/semantic-tokens`,{method:"POST",headers:{"Content-Type":"application/json"},body:i})},async reorderTokens(t,e){return v(t,`${p}/reorder`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({orderedPaths:e})})},async deletePrimitive(t,e){return v(t,`${p}/foundation-primitives?${M(e)}`,{method:"DELETE"})},async deleteSemantic(t,e){return v(t,`${p}/semantic-tokens?${M(e)}`,{method:"DELETE"})},async getDeleteCheck(t,e){return v(t,`${p}/foundation-primitives/delete-check?${M(e)}`,{})},async getSemanticDeleteCheck(t,e){return v(t,`${p}/semantic-tokens/delete-check?${M(e)}`,{})},async importJson(t,e){return v(t,`${p}/import`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({json:e})})},async previewDtcgImport(t,e){return v(t,`${p}/dtcg/preview`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({json:e})})},async importDtcg(t,e,i){return v(t,`${p}/dtcg/import`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({json:e,strategy:i})})},async exportJson(t){const e=await Ye(t),i=await fetch(`${p}/export`,{credentials:"include",headers:e});if(!i.ok)throw new Error("Export failed.");return i.blob()},async publish(t){return v(t,`${p}/publish`,{method:"POST",headers:{}})}};function M(t){const e=new URLSearchParams({path:t.path});return t.id&&e.set("id",t.id),t.type&&e.set("type",t.type),e.toString()}const Qe=new Ze("Site17.ThemeWorkbench.TokenEditorModal",{modal:{type:"sidebar",size:"large"}});class qi extends pe{constructor(){super(),this.dtcgJson="",this.activeTab="tokens",this.isLoading=!0,this.loadErrorMessage="",this.editorOpen=!1,this.editorErrorMessage="",this.editorIsSaving=!1,this.editorTitle="Add Primitive",this.editorModel=E(),this.editorFocusRelationships=!1,this.semanticEditorOpen=!1,this.semanticEditorErrorMessage="",this.semanticEditorIsSaving=!1,this.semanticEditorTitle="Add Semantic Token",this.semanticEditorModel=_(),this.semanticEditorFocusRelationships=!1,this.jsonDraft="{}",this.dtcgFileName="",this.dtcgStrategy="importAsIs",this.dtcgPreview=void 0,this.dtcgSummary=void 0,this.dtcgErrorMessage="",this.dtcgIsPreviewLoading=!1,this.dtcgIsImporting=!1,this.deleteDialogOpen=!1,this.deleteDialogItem=void 0,this.deleteDialogCheck=void 0,this.deleteDialogErrorMessage="",this.deleteDialogIsChecking=!1,this.deleteDialogIsDeleting=!1,this.renameDialogOpen=!1,this.renameDialogDependents=[],this.pendingRenameModel=void 0,this.relationshipReturnFocusTarget=null}static{this.styles=u`
    :host {
      display: block;
      padding: 1rem;
      color: #172033;
    }

    .shell {
      display: grid;
      gap: 1rem;
    }

    .header {
      display: flex;
      justify-content: space-between;
      align-items: start;
      gap: 1rem;
    }

    .tabs {
      display: flex;
      gap: 0.5rem;
      flex-wrap: wrap;
    }

    .tab[active] {
      font-weight: 700;
    }

    .panel {
      border: 1px solid #d8dbe1;
      border-radius: 0.75rem;
      padding: 1rem;
      background: #fff;
    }

    .meta {
      color: #5f6876;
      font-size: 0.9rem;
    }

    pre {
      margin: 0;
      padding: 1rem;
      overflow: auto;
      background: #f6f7f9;
      border-radius: 0.5rem;
      font-size: 0.85rem;
    }
  `}static{this.properties={activeTab:{type:String},state:{attribute:!1},notice:{attribute:!1},isLoading:{type:Boolean},loadErrorMessage:{type:String},editorOpen:{type:Boolean},editorErrorMessage:{type:String},editorIsSaving:{type:Boolean},editorTitle:{type:String},editorModel:{attribute:!1},editorFocusRelationships:{type:Boolean},semanticEditorOpen:{type:Boolean},semanticEditorErrorMessage:{type:String},semanticEditorIsSaving:{type:Boolean},semanticEditorTitle:{type:String},semanticEditorModel:{attribute:!1},semanticEditorFocusRelationships:{type:Boolean},jsonDraft:{type:String},dtcgFileName:{type:String},dtcgStrategy:{type:String},dtcgPreview:{attribute:!1},dtcgSummary:{attribute:!1},dtcgErrorMessage:{type:String},dtcgIsPreviewLoading:{type:Boolean},dtcgIsImporting:{type:Boolean},deleteDialogOpen:{type:Boolean},deleteDialogItem:{attribute:!1},deleteDialogCheck:{attribute:!1},deleteDialogErrorMessage:{type:String},deleteDialogIsChecking:{type:Boolean},deleteDialogIsDeleting:{type:Boolean},renameDialogOpen:{type:Boolean},renameDialogDependents:{attribute:!1},pendingRenameModel:{attribute:!1}}}connectedCallback(){super.connectedCallback(),this.loadState()}async loadState(){this.isLoading=!0;try{this.state=await h.getState(this),this.jsonDraft=this.state.tokenJson,this.loadErrorMessage="",this.notice=void 0}catch{this.state=void 0,this.loadErrorMessage="Could not load tokens.",this.notice=void 0}finally{this.isLoading=!1}}async refreshStateAfterNestedEdit(e){await this.loadState(),e&&(this.notice={tone:"positive",message:e})}async savePrimitive(e){const i=e.detail,r=this.getRenameDependents(i);if(this.hasRenamePathChange(i)&&r.length>0){this.pendingRenameModel=i,this.renameDialogDependents=r,this.renameDialogOpen=!0;return}await this.persistPrimitive(i)}async persistPrimitive(e){this.editorIsSaving=!0,this.editorErrorMessage="";try{this.state=await h.savePrimitive(this,e),this.jsonDraft=this.state.tokenJson,this.loadErrorMessage="",this.editorErrorMessage="",this.notice={tone:"positive",message:"Primitive saved."},this.editorOpen=!1,this.editorModel=E(),this.editorFocusRelationships=!1,this.renameDialogOpen=!1,this.renameDialogDependents=[],this.pendingRenameModel=void 0}catch(i){this.renameDialogOpen=!1,this.renameDialogDependents=[],this.pendingRenameModel=void 0,this.editorErrorMessage=i.message}finally{this.editorIsSaving=!1}}async saveSemantic(e){await this.persistSemantic(e.detail)}async persistSemantic(e){this.semanticEditorIsSaving=!0,this.semanticEditorErrorMessage="";try{this.state=await h.saveSemantic(this,e),this.jsonDraft=this.state.tokenJson,this.loadErrorMessage="",this.semanticEditorErrorMessage="",this.notice={tone:"positive",message:"Semantic token saved."},this.semanticEditorOpen=!1,this.semanticEditorModel=_(),this.semanticEditorFocusRelationships=!1,this.restoreRelationshipFocus()}catch(i){this.semanticEditorErrorMessage=i.message}finally{this.semanticEditorIsSaving=!1}}openAddEditor(){this.closeRenameDialog(),this.semanticEditorOpen=!1,this.editorTitle="Add Primitive",this.editorErrorMessage="",this.editorModel=E("color"),this.editorFocusRelationships=!1,this.editorOpen=!0}openAddSemanticEditor(e){this.closeRenameDialog(),this.editorOpen=!1,this.semanticEditorTitle="Add Semantic Token",this.semanticEditorErrorMessage="",this.semanticEditorModel={..._(),...e},this.semanticEditorFocusRelationships=!1,this.semanticEditorOpen=!0}openEditEditor(e,i){this.closeRenameDialog(),this.semanticEditorOpen=!1,this.editorTitle="Edit Primitive",this.editorErrorMessage="",this.editorModel={id:e.id,type:e.type,label:e.label,path:e.path,originalPath:e.path,value:e.value,unit:e.unit,shadow:e.shadow,border:e.border,typography:e.typography,description:e.description},this.editorFocusRelationships=!!i?.focusRelationships,this.editorOpen=!0}openEditSemanticEditor(e,i){this.closeRenameDialog(),this.editorOpen=!1,this.semanticEditorTitle="Edit Semantic Token",this.semanticEditorErrorMessage="",this.semanticEditorModel={id:e.id,type:e.type,label:e.label,path:e.path,originalPath:e.path,sourcePath:Ki(e.value)},this.semanticEditorFocusRelationships=!!i?.focusRelationships,this.semanticEditorOpen=!0}openTokenEditor(e,i){if(e.kind==="primitive"&&e.primitive){this.openEditEditor(e.primitive,i);return}e.kind==="semantic"&&e.semantic&&this.openEditSemanticEditor(e.semantic,i)}async openDeleteDialog(e){this.deleteDialogOpen=!0,this.deleteDialogItem=e,this.deleteDialogCheck=void 0,this.deleteDialogErrorMessage="",this.deleteDialogIsChecking=!0;try{this.deleteDialogCheck=e.kind==="semantic"?await h.getSemanticDeleteCheck(this,{id:e.id,path:e.path,type:e.tokenType}):await h.getDeleteCheck(this,{id:e.id,path:e.path,type:e.tokenType})}catch(i){console.error("Theme Workbench delete check failed.",{path:e.path,error:i}),this.deleteDialogErrorMessage="Could not check whether this token can be deleted."}finally{this.deleteDialogIsChecking=!1}}closeDeleteDialog(){this.deleteDialogIsDeleting||this.resetDeleteDialog()}resetDeleteDialog(){this.deleteDialogOpen=!1,this.deleteDialogItem=void 0,this.deleteDialogCheck=void 0,this.deleteDialogErrorMessage="",this.deleteDialogIsChecking=!1,this.deleteDialogIsDeleting=!1}getRelationshipModel(e){if(!(!e||!this.state))return Xe(e,this.state.foundationPrimitives,this.state.dependencyGraph,this.state.tokenJson)}getDeleteDialogDependents(){const e=this.deleteDialogItem?.path;if(!e)return this.deleteDialogCheck?.dependents??[];const i=Object.entries(this.state?.dependencyGraph??{}).filter(([,r])=>r.includes(e)).map(([r])=>r).sort((r,n)=>r.localeCompare(n));return i.length>0?i:this.deleteDialogCheck?.dependents??[]}async confirmDelete(){if(!(!this.deleteDialogItem||!this.deleteDialogCheck?.canDelete)){this.deleteDialogIsDeleting=!0,this.deleteDialogErrorMessage="";try{this.state=this.deleteDialogItem.kind==="semantic"?await h.deleteSemantic(this,{id:this.deleteDialogItem.id,path:this.deleteDialogItem.path,type:this.deleteDialogItem.tokenType}):await h.deletePrimitive(this,{id:this.deleteDialogItem.id,path:this.deleteDialogItem.path,type:this.deleteDialogItem.tokenType}),this.jsonDraft=this.state.tokenJson,this.loadErrorMessage="",this.notice={tone:"positive",message:`${this.deleteDialogItem.label} deleted.`},this.resetDeleteDialog()}catch(e){console.error("Theme Workbench delete request failed.",{path:this.deleteDialogItem.path,error:e}),this.deleteDialogErrorMessage=e.message}finally{this.deleteDialogIsDeleting=!1}}}hasRenamePathChange(e){const i=e.originalPath?.trim()??"",r=e.path.trim();return!!i&&!Hi(i,r)}getRenameDependents(e){const i=e.originalPath?.trim();if(!i||!this.hasRenamePathChange(e))return[];const r=Object.entries(this.state?.dependencyGraph??{}).filter(([,a])=>a.includes(i)).map(([a])=>a).sort((a,s)=>a.localeCompare(s));if(r.length===0)return[];const n=Gi(this.state?.tokenJson);return r.map(a=>n.get(a)??C(a))}closeRenameDialog(){this.editorIsSaving||(this.renameDialogOpen=!1,this.renameDialogDependents=[],this.pendingRenameModel=void 0)}async confirmRename(){this.pendingRenameModel&&await this.persistPrimitive(this.pendingRenameModel)}async importJson(){try{this.state=await h.importJson(this,this.jsonDraft),this.jsonDraft=this.state.tokenJson,this.notice={tone:"positive",message:"JSON imported."},this.activeTab="tokens"}catch(e){this.notice={tone:"danger",message:e.message}}}async previewDtcgImport(e,i){this.dtcgFileName=e,this.dtcgJson=i,this.dtcgSummary=void 0,this.dtcgErrorMessage="",this.dtcgPreview=void 0,this.dtcgIsPreviewLoading=!0;try{console.debug("Theme Workbench DTCG preview request.",{fileName:e,jsonLength:i.length}),this.dtcgPreview=await h.previewDtcgImport(this,i),console.debug("Theme Workbench DTCG preview response.",this.dtcgPreview)}catch(r){this.dtcgErrorMessage=r.message,console.debug("Theme Workbench DTCG preview failed.",r)}finally{this.dtcgIsPreviewLoading=!1}}async importDtcg(){if(!this.dtcgJson){this.dtcgErrorMessage="Choose a DTCG JSON file before importing.";return}if(!this.dtcgStrategy){this.dtcgErrorMessage="Choose an import strategy before importing.";return}if(!this.dtcgPreview||!Xi(this.dtcgPreview)){this.dtcgErrorMessage=Qi(this.dtcgPreview);return}this.dtcgIsImporting=!0,this.dtcgErrorMessage="";try{const e=await h.importDtcg(this,this.dtcgJson,this.dtcgStrategy);this.state=e.state,this.jsonDraft=e.state.tokenJson,this.dtcgSummary=e.summary,this.loadErrorMessage="",this.notice={tone:"positive",message:"DTCG tokens imported."}}catch(e){this.dtcgErrorMessage=e.message}finally{this.dtcgIsImporting=!1}}async exportJson(){try{const e=await h.exportJson(this),i=URL.createObjectURL(e),r=document.createElement("a");r.href=i,r.download="theme-workbench-tokens.json",r.click(),URL.revokeObjectURL(i)}catch(e){this.notice={tone:"danger",message:e.message}}}async publish(){try{this.state=await h.publish(this),this.notice={tone:"positive",message:"Generated CSS published."}}catch(e){this.notice={tone:"danger",message:e.message}}}async saveTokenOrder(e){try{const i=await h.reorderTokens(this,e.detail.orderedPaths);this.state=Ji(i,e.detail.orderedPaths),this.jsonDraft=this.state.tokenJson,this.loadErrorMessage="",this.notice={tone:"positive",message:"Token order saved."},e.detail.complete({success:!0})}catch(i){const r=i.message;this.notice={tone:"danger",message:r},e.detail.complete({success:!1,message:r})}}renderTabs(){return o`
      <div class="tabs">
        ${[["tokens","Tokens"],["preview","Preview"],["json","JSON"],["developer","Developer Details"]].map(([i,r])=>o`
            <uui-button
              class="tab"
              .label=${r}
              ?active=${this.activeTab===i}
              look=${this.activeTab===i?"primary":"secondary"}
              @click=${()=>{this.activeTab=i}}>
              ${r}
            </uui-button>
          `)}
      </div>
    `}get unifiedTokenItems(){const e=(this.state?.foundationPrimitives??[]).map(a=>({id:a.id,kind:"primitive",tokenType:a.type,tokenTypeLabel:ce(a),label:a.label,path:a.path,value:a.value,resolvedValue:a.resolvedValue,usageCount:a.usageCount,dependencies:a.dependencies,primitive:a})),i=(this.state?.semanticTokens??[]).map(a=>this.mapSemanticToken(a)),r=new Map;for(const a of[...e,...i])r.set(a.path,a);const n=[];for(const a of this.state?.tokenOrder??[]){const s=r.get(a);s&&(n.push(s),r.delete(a))}return[...n,...r.values()]}async openRelatedTokenModal(e){if(!e)return;const i=await this.getContext(me);i&&i.open(this,Qe,{data:{path:e}}).onSubmit().then(async r=>{r?.didSave&&await this.refreshStateAfterNestedEdit(r.message)}).catch(()=>{})}renderTokens(){return o`
      <div class="meta">
        Theme: ${C(this.state?.activeThemeKey??"default")}
      </div>
      <theme-token-list
        .items=${this.unifiedTokenItems}
        .isLoading=${this.isLoading}
        .errorMessage=${this.loadErrorMessage}
        @add-primitive=${()=>this.openAddEditor()}
        @add-semantic=${()=>this.openAddSemanticEditor()}
        @retry-load=${()=>{this.loadState()}}
        @save-token-order=${e=>{this.saveTokenOrder(e)}}
        @edit-token=${e=>this.openTokenEditor(e.detail)}
        @open-token-relationships=${e=>{this.relationshipReturnFocusTarget=e.detail.origin,this.openTokenEditor(e.detail.item,{focusRelationships:!0})}}
        @delete-token=${e=>{this.openDeleteDialog(e.detail)}}>
      </theme-token-list>
    `}renderDeveloper(){return o`
      <details>
        <summary>Show developer details</summary>
        <div class="inline-list">
          <div>
            <strong>Raw token JSON</strong>
            <pre>${this.state?.tokenJson??""}</pre>
          </div>
          <div>
            <strong>Generated CSS</strong>
            <pre>${this.state?.draftCss??""}</pre>
          </div>
          <div>
            <strong>Dependency graph</strong>
            <pre>${JSON.stringify(this.state?.dependencyGraph??{},null,2)}</pre>
          </div>
          <div>
            <strong>Validation messages</strong>
            <pre>${(this.state?.validationMessages??[]).join(`
`)||"None"}</pre>
          </div>
          <div>
            <strong>Build details</strong>
            <pre>Status: ${this.state?.status??""}</pre>
          </div>
        </div>
      </details>
    `}mapSemanticToken(e){return{id:e.id,kind:"semantic",tokenType:e.type,tokenTypeLabel:ce(e.type),label:e.label,path:e.path,value:e.value,resolvedValue:e.resolvedValue,usageCount:e.usageCount,dependencies:e.dependencies,semantic:e}}renderActivePanel(){switch(this.activeTab){case"tokens":return this.renderTokens();case"preview":return o`<theme-style-preview .draftCss=${this.state?.draftCss??""}></theme-style-preview>`;case"json":return o`
          <token-json-import-export
            .json=${this.jsonDraft}
            .dtcgFileName=${this.dtcgFileName}
            .dtcgStrategy=${this.dtcgStrategy}
            .dtcgPreview=${this.dtcgPreview}
            .dtcgSummary=${this.dtcgSummary}
            .dtcgErrorMessage=${this.dtcgErrorMessage}
            .dtcgIsPreviewLoading=${this.dtcgIsPreviewLoading}
            .dtcgIsImporting=${this.dtcgIsImporting}
            @json-change=${e=>{this.jsonDraft=e.detail}}
            @dtcg-file-selected=${e=>{this.previewDtcgImport(e.detail.fileName,e.detail.json)}}
            @dtcg-strategy-change=${e=>{this.dtcgStrategy=e.detail}}
            @import-dtcg=${()=>{this.importDtcg()}}
            @import-json=${()=>{this.importJson()}}
            @export-json=${()=>{this.exportJson()}}>
          </token-json-import-export>
        `;case"developer":return this.renderDeveloper();default:return l}}render(){return o`
      <div class="shell">
        <div class="header">
          <div>
            <h1>Theme Workbench</h1>
            <div class="meta">
              ${this.state?o`Draft updated ${bi(this.state.updatedDateUtc)}`:"Loading"}
            </div>
          </div>
          <uui-button label="Publish generated CSS" look="primary" color="positive" @click=${()=>{this.publish()}}>
            Publish generated CSS
          </uui-button>
        </div>

        ${this.notice?o`
              <uui-alert color=${this.notice.tone==="danger"?"danger":"positive"}>
                ${this.notice.message}
              </uui-alert>
            `:l}

        ${this.renderTabs()}
        <div class="panel">
          ${this.activeTab!=="tokens"&&this.isLoading?o`<uui-loader-bar></uui-loader-bar>`:this.renderActivePanel()}
        </div>
      </div>

      <theme-primitive-editor
        .open=${this.editorOpen}
        .embedded=${!1}
        .errorMessage=${this.editorErrorMessage}
        .isSaving=${this.editorIsSaving}
        .title=${this.editorTitle}
        .model=${this.editorModel}
        .focusRelationships=${this.editorFocusRelationships}
        .relationshipModel=${this.getRelationshipModel(this.editorModel.originalPath??"")}
        .existingPaths=${(this.state?.foundationPrimitives??[]).map(e=>e.path)}
        @close-editor=${()=>{this.editorOpen=!1,this.editorErrorMessage="",this.editorModel=E(),this.editorFocusRelationships=!1,this.closeRenameDialog(),this.restoreRelationshipFocus()}}
        @open-related-token=${e=>{this.openRelatedTokenModal(e.detail.path)}}
        @save-primitive=${e=>{this.savePrimitive(e)}}>
      </theme-primitive-editor>

      <theme-semantic-editor
        .open=${this.semanticEditorOpen}
        .embedded=${!1}
        .errorMessage=${this.semanticEditorErrorMessage}
        .isSaving=${this.semanticEditorIsSaving}
        .title=${this.semanticEditorTitle}
        .model=${this.semanticEditorModel}
        .sourceItems=${this.unifiedTokenItems}
        .focusRelationships=${this.semanticEditorFocusRelationships}
        .relationshipModel=${this.getRelationshipModel(this.semanticEditorModel.originalPath??"")}
        .existingPaths=${(this.state?.semanticTokens??[]).map(e=>e.path)}
        @close-editor=${()=>{this.semanticEditorOpen=!1,this.semanticEditorErrorMessage="",this.semanticEditorModel=_(),this.semanticEditorFocusRelationships=!1,this.restoreRelationshipFocus()}}
        @open-related-token=${e=>{this.openRelatedTokenModal(e.detail.path)}}
        @save-semantic=${e=>{this.saveSemantic(e)}}>
      </theme-semantic-editor>

      <theme-primitive-delete-dialog
        .open=${this.deleteDialogOpen}
        .item=${this.deleteDialogItem}
        .check=${this.deleteDialogCheck}
        .dependents=${this.getDeleteDialogDependents()}
        .relationshipModel=${this.getRelationshipModel(this.deleteDialogItem?.path)}
        .errorMessage=${this.deleteDialogErrorMessage}
        .isChecking=${this.deleteDialogIsChecking}
        .isDeleting=${this.deleteDialogIsDeleting}
        @close-delete-dialog=${()=>this.closeDeleteDialog()}
        @confirm-delete=${()=>{this.confirmDelete()}}>
      </theme-primitive-delete-dialog>

      <theme-primitive-rename-dialog
        .open=${this.renameDialogOpen}
        .dependents=${this.renameDialogDependents}
        .path=${this.pendingRenameModel?.path??""}
        .isSaving=${this.editorIsSaving}
        @close-rename-dialog=${()=>this.closeRenameDialog()}
        @confirm-rename=${()=>{this.confirmRename()}}>
      </theme-primitive-rename-dialog>
    `}restoreRelationshipFocus(){const e=this.relationshipReturnFocusTarget;this.relationshipReturnFocusTarget=null,e&&requestAnimationFrame(()=>e.focus())}}customElements.define("theme-workbench-section-view",qi);function Ji(t,e){const i=new Map;e.forEach((n,a)=>i.set(n,a));const r=(n,a)=>(i.get(n)??Number.MAX_SAFE_INTEGER)-(i.get(a)??Number.MAX_SAFE_INTEGER);return{...t,tokenOrder:e,foundationPrimitives:[...t.foundationPrimitives].sort((n,a)=>r(n.path,a.path)),semanticTokens:[...t.semanticTokens].sort((n,a)=>r(n.path,a.path))}}function Hi(t,e){return t.localeCompare(e,void 0,{sensitivity:"accent"})===0}function Gi(t){if(!t)return new Map;try{let e=function(n,a){for(const[s,c]of Object.entries(n)){if(!c||typeof c!="object"||Array.isArray(c))continue;const m=Ke(a?`${a}.${s}`:s);if("$type"in c&&"$value"in c){const w=c.$extensions?.themeWorkbench?.label;r.set(m,w||C(m));continue}e(c,m)}};const i=JSON.parse(t),r=new Map;return e(i,""),r}catch{return new Map}}function ce(t){const e=typeof t=="string"?t:t.type;switch(e){case"fontWeight":return"Font Weight";case"fontFamily":return"Font Family";default:return e.charAt(0).toUpperCase()+e.slice(1)}}function _(){return{type:"color",label:"",path:"",originalPath:"",sourcePath:""}}function Ki(t){const e=t.match(/^\{([^}]+)\}$/);return e?e[1]:t}function Xi(t){return Yi(t)>0?!0:typeof t.canImport=="boolean"?t.canImport:!1}function Yi(t){return Number.isFinite(t.supportedTokenCount)&&t.supportedTokenCount>0?t.supportedTokenCount:t.typeCounts.reduce((e,i)=>e+(Zi(i.type)?i.count:0),0)}function Qi(t){return t?.validationMessage?.trim()||"No supported tokens were found in this file."}function Zi(t){switch(t.trim().toLowerCase()){case"color":case"dimension":case"number":case"fontweight":return!0;default:return!1}}class er extends pe{static{this.properties={modalContext:{attribute:!1},state:{attribute:!1},isLoading:{type:Boolean},loadErrorMessage:{type:String},editorErrorMessage:{type:String},isSaving:{type:Boolean}}}static{this.styles=u`
    :host {
      display: flex;
      flex-direction: column;
      flex: 1 1 auto;
      height: 100%;
      min-height: 0;
      background: #fff;
    }

    .editor-host {
      display: flex;
      flex: 1 1 auto;
      min-height: 0;
    }

    theme-primitive-editor,
    theme-semantic-editor {
      display: block;
      flex: 1 1 auto;
      min-height: 0;
    }

    .status {
      padding: 1rem;
    }
  `}constructor(){super(),this.state=void 0,this.isLoading=!0,this.loadErrorMessage="",this.editorErrorMessage="",this.isSaving=!1}connectedCallback(){super.connectedCallback(),this.loadState()}async loadState(){this.isLoading=!0,this.loadErrorMessage="";try{this.state=await h.getState(this)}catch(e){this.loadErrorMessage=e.message||"Could not load token.",this.state=void 0}finally{this.isLoading=!1}}get currentPath(){return this.modalContext?.data.path??""}get currentItem(){return he(this.state).find(e=>e.path===this.currentPath)}get relationshipModel(){if(!(!this.state||!this.currentPath))return Xe(this.currentPath,this.state.foundationPrimitives,this.state.dependencyGraph,this.state.tokenJson)}get primitiveModel(){const e=this.currentItem?.primitive;if(e)return{id:e.id,type:e.type,label:e.label,path:e.path,originalPath:e.path,value:e.value,unit:e.unit,shadow:e.shadow,border:e.border,typography:e.typography,description:e.description}}get semanticModel(){const e=this.currentItem?.semantic;if(e)return{id:`semantic:${e.path}`,type:e.type,label:e.label,path:e.path,originalPath:e.path,sourcePath:ir(e.value)}}close(){this.modalContext?.reject()}async savePrimitive(e){this.isSaving=!0,this.editorErrorMessage="";try{this.state=await h.savePrimitive(this,e.detail),this.modalContext?.setValue({didSave:!0,message:"Primitive saved."}),this.modalContext?.submit()}catch(i){this.editorErrorMessage=i.message}finally{this.isSaving=!1}}async saveSemantic(e){this.isSaving=!0,this.editorErrorMessage="";try{this.state=await h.saveSemantic(this,e.detail),this.modalContext?.setValue({didSave:!0,message:"Semantic token saved."}),this.modalContext?.submit()}catch(i){this.editorErrorMessage=i.message}finally{this.isSaving=!1}}async openRelatedToken(e){const i=await this.getContext(me);!i||!e||i.open(this,Qe,{data:{path:e}}).onSubmit().then(async r=>{r?.didSave&&await this.loadState()}).catch(()=>{})}render(){return this.isLoading?o`<div class="status"><uui-loader-bar></uui-loader-bar></div>`:this.loadErrorMessage?o`<div class="status"><uui-alert color="danger">${this.loadErrorMessage}</uui-alert></div>`:this.currentItem?o`
      ${this.currentItem.kind==="primitive"&&this.primitiveModel?o`
            <div class="editor-host">
              <theme-primitive-editor
                .open=${!0}
                .embedded=${!0}
                .title=${"Edit Primitive"}
                .model=${this.primitiveModel}
                .existingPaths=${(this.state?.foundationPrimitives??[]).map(e=>e.path)}
                .errorMessage=${this.editorErrorMessage}
                .isSaving=${this.isSaving}
                .relationshipModel=${this.relationshipModel}
                .focusRelationships=${!1}
                @close-editor=${()=>this.close()}
                @save-primitive=${e=>{this.savePrimitive(e)}}
                @open-related-token=${e=>{this.openRelatedToken(e.detail.path)}}>
              </theme-primitive-editor>
            </div>
          `:l}
      ${this.currentItem.kind==="semantic"&&this.semanticModel?o`
            <div class="editor-host">
              <theme-semantic-editor
                .open=${!0}
                .embedded=${!0}
                .title=${"Edit Semantic Token"}
                .model=${this.semanticModel}
                .sourceItems=${he(this.state)}
                .existingPaths=${(this.state?.semanticTokens??[]).map(e=>e.path)}
                .errorMessage=${this.editorErrorMessage}
                .isSaving=${this.isSaving}
                .relationshipModel=${this.relationshipModel}
                .focusRelationships=${!1}
                @close-editor=${()=>this.close()}
                @save-semantic=${e=>{this.saveSemantic(e)}}
                @open-related-token=${e=>{this.openRelatedToken(e.detail.path)}}>
              </theme-semantic-editor>
            </div>
          `:l}
    `:o`<div class="status"><uui-alert color="danger">Token not found.</uui-alert></div>`}}customElements.define("theme-workbench-token-editor-modal",er);function he(t){const e=(t?.foundationPrimitives??[]).map(a=>({id:a.id,kind:"primitive",tokenType:a.type,tokenTypeLabel:a.type,label:a.label,path:a.path,value:a.value,resolvedValue:a.resolvedValue,usageCount:a.usageCount,dependencies:a.dependencies,primitive:a})),i=(t?.semanticTokens??[]).map(a=>tr(a)),r=new Map;for(const a of[...e,...i])r.set(a.path,a);const n=[];for(const a of t?.tokenOrder??[]){const s=r.get(a);s&&(n.push(s),r.delete(a))}return[...n,...r.values()]}function tr(t){return{id:t.id,kind:"semantic",tokenType:t.type,tokenTypeLabel:t.type,label:t.label,path:t.path,value:t.value,resolvedValue:t.resolvedValue,usageCount:t.usageCount,dependencies:t.dependencies,semantic:t}}function ir(t){const e=t.trim();return e.startsWith("{")&&e.endsWith("}")?e.slice(1,-1):e}
//# sourceMappingURL=theme-workbench.js.map
