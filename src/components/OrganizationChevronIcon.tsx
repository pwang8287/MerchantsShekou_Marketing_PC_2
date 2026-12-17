interface OrganizationChevronIconProps {direction?:'down'|'right';className?:string;}
export function OrganizationChevronIcon({direction='down',className=''}:OrganizationChevronIconProps){
 return <svg className={`organization-chevron organization-chevron-${direction} ${className}`} viewBox="0 0 1024 1024" aria-hidden="true" focusable="false"><path fill="currentColor" d="M831.872 340.864 512 652.672 192.128 340.864a30.592 30.592 0 0 0-42.752 0 29.12 29.12 0 0 0 0 41.6L489.664 714.24a32 32 0 0 0 44.672 0l340.288-331.712a29.12 29.12 0 0 0 0-41.728 30.592 30.592 0 0 0-42.752 0z"/></svg>;
}
