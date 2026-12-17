export default function PostLoading () {
  return (
    <div className='flex flex-col gap-5'>
      {[1, 2, 3].map(item => (
        <div
          key={item}
          className='card animate-pulse overflow-hidden rounded-2xl border border-base-300 bg-base-100 shadow-sm'
        >
          <div className='p-4'>
            <div className='flex items-center gap-3'>
              <div className='skeleton size-11 shrink-0 rounded-full' />
              <div className='flex flex-1 flex-col gap-2'>
                <div className='skeleton h-3 w-28' />
                <div className='skeleton h-3 w-40' />
              </div>
              <div className='skeleton size-6 rounded-full' />
            </div>

            <div className='mt-5 flex flex-col gap-2'>
              <div className='skeleton h-3 w-3/4' />
              <div className='skeleton h-3 w-1/2' />
            </div>
          </div>

          <div className='skeleton h-72 w-full rounded-none' />

          <div className='flex justify-between p-4'>
            <div className='skeleton h-3 w-20' />
            <div className='skeleton h-3 w-36' />
          </div>

          <div className='divider mx-4 my-0 w-auto' />

          <div className='grid grid-cols-3 gap-3 p-3'>
            <div className='skeleton h-8 rounded-lg' />
            <div className='skeleton h-8 rounded-lg' />
            <div className='skeleton h-8 rounded-lg' />
          </div>
        </div>
      ))}
    </div>
  )
}
